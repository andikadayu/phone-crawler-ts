import { BaseController } from "./baseController";

export class PageController extends BaseController {
  async getAllPage(brandLink: string): Promise<string[]> {
    const response = await this.bottleneck.schedule(() =>
      this.httpService.get({ url: brandLink })
    );
    const html = response.data;
    const $ = this.htmlSelector.load(html);

    const pages: string[] = [];
    $("div.review-nav-v2 div.nav-pages a").each((_, el) => {
      const page = $(el).get(0)?.attribs.href ?? "";
      if (
        !$(el).hasClass("prevnextbuttondis") &&
        !$(el).hasClass("prevnextbutton")
      ) {
        pages.push(page);
      }
    });

    return pages;
  }

  async getProductsOnPage(pageLink: string): Promise<string[]> {
    const response = await this.bottleneck.schedule(() =>
      this.httpService.get({ url: pageLink })
    );
    const html = response.data;
    const $ = this.htmlSelector.load(html);

    const products: string[] = [];

    $("div.makers ul li").each((_, el) => {
      const link = $("a", el).get(0)?.attribs.href ?? "";
      link != "" && products.push(link);
    });

    return products;
  }
}
