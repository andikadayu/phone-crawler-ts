export interface BrandProduct {
  brandName: string | null;
  listProduct: string[] | null;
}

export interface ProductDetail {
  device?: string | null;
  memory?: number | null;
  internal_storage?: number | null;
  os_price?: number | null;
  price_unit?: string | null;
  dual_sim?: boolean | null;
  esim?: boolean | null;
  memory_slot?: boolean | null;
  five_g?: boolean | null;
  nfc?: boolean | null;
  body_length?: number | null;
  body_width?: number | null;
  body_thickness?: number | null;
  weight?: number | null;
  battery?: number | null;
  display_type?: string | null;
  display_size?: number | null;
  display_res?: string | null;
  refesh_rate?: number | null;
  display_hdr?: boolean | null;
  brand?: string | null;
  Image_url?: string | null;
  os?: string | null;
  chipset?: string | null;
  cpu?: string | null;
  gpu?: string | null;
  year?: number | null;
  status?: string | null;
  front_camera?: number[] | null;
  main_camera?: number[] | null;
}

export interface ProductModels {
  list_memory: number[];
  list_internal_storage: number[];
}
