import Bottleneck from "bottleneck";
import HttpServices from "../services/httpService";
import * as cheerio from "cheerio";
import { scrapperConst } from "../constant/scrapper";

export class BaseController {
  protected httpService: HttpServices = new HttpServices();
  protected htmlSelector = cheerio;
  protected bottleneck = new Bottleneck({ minTime: 1000 }); // 1 request/sec
  protected scrapPath = scrapperConst;
}
