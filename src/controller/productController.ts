import type { CheerioAPI } from "cheerio";
import { BaseController } from "./baseController";
import type { ProductDetail, ProductModels } from "../models/product";

export class ProductController extends BaseController {
  async getProductDetail(productLink: string): Promise<ProductDetail[]> {
    const response = await this.bottleneck.schedule(() =>
      this.httpService.get({ url: productLink })
    );
    const html = response.data;
    const $ = this.htmlSelector.load(html);
    const title = this.gitTitle($);
    const imageUrl = this.getImage($);

    let productDetailModel: ProductDetail = {};

    let brand: string | null = null;

    const brands = productLink.split("_");
    if (brands.length > 0 && !brand) {
      brand = brands[0] ?? null;
    }

    productDetailModel.device = title;
    productDetailModel.Image_url = imageUrl;
    productDetailModel.brand = brand ?? null;

    let ramInternalModels: ProductModels = {
      list_memory: [],
      list_internal_storage: [],
    };

    $("div#specs-list table tbody tr").each((_, element) => {
      const value = $(element).find("td.nfo").text().trim();
      const dataSpec =
        $(element).find("td.nfo").attr("data-spec")?.trim() ?? null;

      switch (dataSpec) {
        case "internalmemory":
          ramInternalModels = this.getRamInternalModels(value);
          break;
        case "sim":
          const simInfo = this.getDualandEsim(value);
          productDetailModel.dual_sim = simInfo.dual_sim;
          productDetailModel.esim = simInfo.esim;
          break;
        case "memoryslot":
          productDetailModel.memory_slot = this.yesNoToBoolean(value);
          break;
        case "net5g":
          productDetailModel.five_g = true;
          break;
        case "nfc":
          productDetailModel.nfc = this.yesNoToBoolean(value);
          break;
        case "dimensions":
          const dimensions = this.extractDimensions(value);
          productDetailModel.body_length = dimensions.length;
          productDetailModel.body_width = dimensions.width;
          productDetailModel.body_thickness = dimensions.thickness;
          break;
        case "weight":
          const weightMatch = value.match(/([\d.]+)\s*g/i);
          if (weightMatch) {
            productDetailModel.weight = parseFloat(weightMatch[1] ?? "0");
          }
          break;
        case "batdescription1":
          const batteryMatch = value.match(/([\d.]+)\s*mAh/i);
          if (batteryMatch) {
            productDetailModel.battery = parseInt(batteryMatch[1] ?? "0");
          }
          break;
        case "displaytype":
          const displayInfo = this.extractDisplacy(value);
          productDetailModel.display_type = displayInfo.type;
          productDetailModel.refesh_rate = displayInfo.refresh_rate;
          productDetailModel.display_hdr = displayInfo.hdr;
          break;
        case "displaysize":
          productDetailModel.display_size = this.extractDisplaySize(value);
          break;
        case "displayresolution":
          productDetailModel.display_res = this.extractDisplayResolution(value);
          break;
        case "os":
          productDetailModel.os = value;
          break;
        case "chipset":
          productDetailModel.chipset = value;
          break;
        case "cpu":
          productDetailModel.cpu = value;
          break;
        case "gpu":
          productDetailModel.gpu = value;
          break;
        case "year":
          const yearMatch = value.match(/(\d{4})/);
          if (yearMatch) {
            productDetailModel.year = parseInt(yearMatch[1] ?? "0");
          }
          break;
        case "status":
          productDetailModel.status = value;
          break;
        case "price":
          const priceInfo = this.extractPrice(value);
          productDetailModel.os_price = priceInfo.price;
          productDetailModel.price_unit = priceInfo.currency;
          break;
        case "cam2modules":
          productDetailModel.front_camera = this.extractCameraMegaPixel(value);
          break;
        case "cam1modules":
          productDetailModel.main_camera = this.extractCameraMegaPixel(value);
          break;

        default:
          break;
      }
    });
    let all_models_product: ProductDetail[] = [];
    if (ramInternalModels.list_memory.length > 0) {
      for (const mem of ramInternalModels.list_memory) {
        let model: ProductDetail = { ...productDetailModel };
        model.memory = mem;
        model.device = `${productDetailModel.device} ${mem}GB`;
        if (ramInternalModels.list_internal_storage.length > 0) {
          for (const internal of ramInternalModels.list_internal_storage) {
            let modelWithInternal: ProductDetail = { ...model };
            modelWithInternal.internal_storage = internal;
            const storageStr =
              internal >= 1024 ? `${internal / 1024}TB` : `${internal}GB`;
            modelWithInternal.device = `${model.device} ${storageStr}`;
            all_models_product.push(modelWithInternal);
          }
        } else {
          all_models_product.push(model);
        }
      }
    } else if (ramInternalModels.list_internal_storage.length > 0) {
      for (const internal of ramInternalModels.list_internal_storage) {
        let model: ProductDetail = { ...productDetailModel };
        model.internal_storage = internal;
        const storageStr =
          internal >= 1024 ? `${internal / 1024}TB` : `${internal}GB`;
        model.device = `${productDetailModel.device} ${storageStr}`;
        all_models_product.push(model);
      }
    } else {
      all_models_product.push(productDetailModel);
    }

    console.log("All Models:", all_models_product);
    return all_models_product;
  }

  private gitTitle($: CheerioAPI) {
    return $("h1.specs-phone-name-title").text().trim();
  }

  private getImage($: CheerioAPI) {
    return $("div.specs-photo-main a img").attr("src") ?? "";
  }

  private getRamInternalModels(value: string): ProductModels {
    let ramInternalModels: ProductModels = {
      list_memory: [],
      list_internal_storage: [],
    };

    console.log("Found internal memory:", value);
    for (const part of value.split(", ")) {
      console.log("Part:", part);
      const memInter = part.split(" ");
      if (memInter.length < 2) continue;
      const mem = parseInt(memInter[1]!.replace(/[^0-9]/g, ""));
      const internalStr = memInter[0]!;
      const internalNum = parseInt(internalStr.replace(/[^0-9]/g, ""));
      let internal = internalNum;
      if (internalStr.toUpperCase().includes("TB")) {
        internal *= 1024; // Convert TB to GB
      }
      if (!isNaN(mem)) {
        if (!ramInternalModels.list_memory) {
          ramInternalModels.list_memory = [];
        }
        ramInternalModels.list_memory.push(mem);
      }
      if (!isNaN(internal)) {
        if (!ramInternalModels.list_internal_storage) {
          ramInternalModels.list_internal_storage = [];
        }
        ramInternalModels.list_internal_storage.push(internal);
      }
    }

    return ramInternalModels;
  }

  private getDualandEsim(value: string): { dual_sim: boolean; esim: boolean } {
    console.log("Found sim:", value);
    const lowerValue = value.toLowerCase();
    return {
      dual_sim: lowerValue.includes("+"),
      esim: lowerValue.includes("e-sim") || lowerValue.includes("esim"),
    };
  }

  private yesNoToBoolean(value: string): boolean {
    return value.toLowerCase() === "yes";
  }

  private extractDimensions(value: string): {
    length: number;
    width: number;
    thickness: number;
  } {
    const dimensionInch = value.match(
      /([\d.]+)\s*x\s*([\d.]+)\s*x\s*([\d.]+)\s*in/i
    );
    if (dimensionInch) {
      return {
        length: parseFloat(dimensionInch[1] ?? "0"),
        width: parseFloat(dimensionInch[2] ?? "0"),
        thickness: parseFloat(dimensionInch[3] ?? "0"),
      };
    } else {
      const dimensionMm = value.match(
        /([\d.]+)\s*x\s*([\d.]+)\s*x\s*([\d.]+)\s*mm/i
      );
      if (dimensionMm) {
        return {
          length: parseFloat(dimensionMm[1] ?? "0") / 25.4,
          width: parseFloat(dimensionMm[2] ?? "0") / 25.4,
          thickness: parseFloat(dimensionMm[3] ?? "0") / 25.4,
        };
      } else {
        return { length: 0, width: 0, thickness: 0 };
      }
    }
  }

  private extractDisplacy(value: string): {
    type: string;
    refresh_rate: number;
    hdr: boolean;
  } {
    let displayType = "";
    let refreshRate = 0;
    let hdr = false;

    // Extract display type
    const typeMatch = value.match(/AMOLED|OLED|LCD|IPS|Retina/i);
    if (typeMatch) {
      displayType = typeMatch[0];
    }

    // Extract refresh rate
    const refreshMatch = value.match(/(\d{2,3}Hz)/i);
    if (refreshMatch) {
      refreshRate = parseInt(refreshMatch[1] ?? "0");
    }

    // Check for HDR support
    hdr = /HDR/i.test(value);

    return {
      type: displayType,
      refresh_rate: refreshRate,
      hdr: hdr,
    };
  }

  private extractDisplaySize(value: string): number {
    const sizeMatch = value.match(/([\d.]+)\s*inches?/i);
    if (sizeMatch) {
      return parseFloat(sizeMatch[1] ?? "0");
    }
    return 0;
  }

  private extractDisplayResolution(value: string): string {
    const resMatch = value.match(/(\d{3,4} x \d{3,4})/i);
    if (resMatch) {
      return resMatch[1] ?? "";
    }
    return "";
  }

  private extractPrice(value: string): { price: number; currency: string } {
    let priceValue = value;
    if (priceValue.toLowerCase().startsWith("about")) {
      const aboutMatch = priceValue.match(/about\s+([\d,]+)/i);
      if (aboutMatch) {
        priceValue = aboutMatch[1] ?? "";
      }
    } else if (priceValue.includes("/")) {
      priceValue = priceValue.split("/")[0]?.trim() ?? "";
    }
    const priceMatch = priceValue.match(/([\d,]+(?:\.\d{2})?)/);
    if (priceMatch) {
      const priceStr = priceMatch[1]?.replace(/,/g, "");
      const price = parseFloat(priceStr ?? "0");
      let currency = "";
      if (priceValue.includes("€")) currency = "EUR";
      else if (priceValue.includes("£")) currency = "GBP";
      else if (priceValue.includes("₹")) currency = "INR";
      else {
        const currencyMatch = priceValue.match(/[\d,.]+\s*([A-Za-z]{3})/);
        if (currencyMatch) {
          currency = currencyMatch[1] ?? "";
        }
      }
      return { price, currency };
    }
    return { price: 0, currency: "" };
  }

  private extractCameraMegaPixel(value: string): number[] {
    const megaPixels: number[] = [];
    const parts = value.split(",");
    for (const part of parts) {
      const mpMatch = part.match(/([\d.]+)\s*MP/i);
      if (mpMatch) {
        const mp = parseFloat(mpMatch[1] ?? "0");
        if (!isNaN(mp)) {
          megaPixels.push(mp);
        }
      }
    }
    return megaPixels;
  }
}
