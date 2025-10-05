import { TypeModelDisable } from "./constant/typeModels";
import { BrandController } from "./controller/brandController";
import { PageController } from "./controller/pageController";
import { ProductController } from "./controller/productController";
import { FileHelper } from "./helpers/files";
import { StringHelper } from "./helpers/strings";
import { TimeHelpers } from "./helpers/time";
import type { BrandProduct } from "./models/product";

const runApp = async () => {
  // init controller
  const brandControlelr = new BrandController();
  const pageController = new PageController();
  const productController = new ProductController();

  // get brands and other
  const brands = await brandControlelr.getListBrands();

  const productLink: string[] = [];

  for (const brand of brands) {
    await TimeHelpers.sleep(1000);

    const brandName = brand.split("-")[0] ?? "";

    // Check Cache by brand
    const cacheBrands = FileHelper.readJsonFileWithModel<BrandProduct>(
      `${brandName}-products.json`
    );

    if (
      cacheBrands &&
      cacheBrands.listProduct &&
      cacheBrands.listProduct.length > 0
    ) {
      console.log(`using cache of ${brandName} product`);
      productLink.push(...cacheBrands.listProduct);
      continue;
    }

    // init params for insert
    const products: string[] = [];
    let theProductBrand: BrandProduct = {
      brandName: brandName,
      listProduct: products,
    };

    const pages = await pageController.getAllPage(brand);
    for (const page of pages) {
      await TimeHelpers.sleep(1000);
      const linkProduct = await pageController.getProductsOnPage(page);
      products.push(...linkProduct);
    }
    theProductBrand.listProduct = products;

    FileHelper.saveToJsonFile(theProductBrand, `${brandName}-products.json`);
    productLink.push(...products);
  }

  console.log(`Total product: ${productLink.length}`);

  const brandToCrawl = "samsung";

  // Read Product from file one by one manual (for prevent too many request / block ip)
  const readForProduct = FileHelper.readJsonFileWithModel<BrandProduct>(
    `${brandToCrawl}-products.json`
  );

  const allProductDetail = [];

  for (const link of readForProduct?.listProduct ?? []) {
    if (
      link.trim().includes("watch") ||
      link.trim().includes("tablet") ||
      link.trim().includes("ipad")
    ) {
      console.log(`Skip link ${link}`);
      continue;
    }
    await TimeHelpers.sleep(30000);

    if (
      link.trim().includes("watch") ||
      link.trim().includes("tablet") ||
      link.trim().includes("ipad")
    ) {
      console.log(`Skip link ${link}`);
      continue;
    }

    try {
      const detail = await productController.getProductDetail(link);
      allProductDetail.push(...detail);
      console.log(`Get detail for ${link} successfully`);
    } catch (error) {
      console.error(
        `Error getting detail for ${link}:`,
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  console.log(`Total product detail fetched: ${allProductDetail.length}`);

  // save to file
  FileHelper.saveToJsonFile(
    allProductDetail,
    `all-product-detail-${brandToCrawl}-${Date.now()}.json`
  );

  // Save JSON to CSV File
  FileHelper.saveToCsvFile(
    allProductDetail,
    `all-product-detail-${brandToCrawl}-${Date.now()}.csv`
  );
};

(async () => {
  try {
    await runApp();
  } catch (error) {
    console.error(
      "Error:",
      error instanceof Error ? error.message : String(error)
    );
  }
})();
