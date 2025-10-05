import { whitelistBrand } from "../constant/whitelistBrand";
import { FileHelper } from "../helpers/files";
import { StringHelper } from "../helpers/strings";
import { BaseController } from "./baseController";

export class BrandController extends BaseController {
  async getListBrands() {
    // Get Data Cache from json file
    const cachedData =
      FileHelper.readJsonFileWithModel<string[]>("brands.json");

    if (cachedData && cachedData.length > 0) {
      console.log("Using cached brand data.");
      return cachedData;
    }

    const response = await this.bottleneck.schedule(() =>
      this.httpService.get({ url: this.scrapPath.LIST_BRAND_URL })
    );
    const html = response.data;
    const $ = this.htmlSelector.load(html);
    const brands: string[] = [];

    $("div.st-text table tbody tr").each((_, el) => {
      $("td a", el).each((_, link) => {
        const brand = $(link).get(0)?.attribs.href?.split("-")[0];
        const linkBrand = $(link).get(0)?.attribs.href ?? "";
        if (
          brand &&
          StringHelper.isOnArrayString(whitelistBrand, brand, true)
        ) {
          linkBrand !== "" && brands.push(linkBrand);
        }
      });
    });

    FileHelper.saveToJsonFile(brands, "brands.json");

    return brands;
  }
}
