import type { AxiosInstance, AxiosResponse } from "axios";
import axios from "axios";
import { httpContant } from "../constant/http";
import type { HttpRequest } from "../models/http";

export default class HttpServices {
  private readonly http: AxiosInstance;
  constructor() {
    this.http = axios.create({
      baseURL: httpContant.BASE_URL,
      headers: {
        "User-Agent": httpContant.HEADER_AGENT,
      },
    });
  }

  async get({ url, data }: HttpRequest): Promise<AxiosResponse> {
    try {
      return await this.http.get(url, { params: data });
    } catch (error) {
      throw error;
    }
  }

  async post({ url, data }: HttpRequest): Promise<AxiosResponse> {
    try {
      return await this.http.post(url, data);
    } catch (error) {
      throw error;
    }
  }

  async put({ url, data }: HttpRequest): Promise<AxiosResponse> {
    try {
      return await this.http.put(url, data);
    } catch (error) {
      throw error;
    }
  }

  async delete({ url }: HttpRequest): Promise<AxiosResponse> {
    try {
      return await this.http.delete(url);
    } catch (error) {
      throw error;
    }
  }
}
