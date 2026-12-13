import type { CartItem, ShopOrder, ShopProduct, ShrimpCondition, ShrimpSize } from "../../api/shop.api";
import { getApiBaseUrl } from "../../lib/api";

export interface CartLine {
  item: CartItem;
  product: ShopProduct;
  price: number;
}

export type QuantityChange = { delta: -1 | 1 } | { quantity: number };

export const sizeNames: Record<ShrimpSize, string> = {
  small: "Nhỏ",
  medium: "Vừa",
  adult: "Trưởng thành",
};
export const liveDeliveryNotice = (km?: number | null) =>
  km
    ? `Tôm sống chỉ được giao trong phạm vi ${km} km theo đường bộ tính từ cửa hàng.`
    : "Phạm vi giao tôm sống được kiểm tra theo địa chỉ nhận hàng.";
export const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});
export const card =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
export const primary =
  "rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50";
export const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700";
export const shopNavButton =
  "group inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 aria-[current=page]:border-teal-600 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-800 motion-safe:transition-[color,background-color,border-color,transform,box-shadow] motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-sm motion-safe:active:translate-y-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-teal-950 dark:hover:text-teal-200 dark:aria-[current=page]:bg-teal-950 dark:aria-[current=page]:text-teal-200";
export const shopNavIcon =
  "size-4 shrink-0 text-teal-700 motion-safe:transition-transform motion-safe:group-hover:scale-110 dark:text-teal-300";
export const sku = ({
  productId,
  size,
  condition,
}: ShopOrder["items"][number] | CartItem) =>
  `${productId}/${size}/${condition ?? ""}`;
export const conditionName = (condition: ShrimpCondition) =>
  condition === "live" ? "Sống" : "Đông lạnh";

export function productImage(product: ShopProduct) {
  return imageUrl(product.image ?? "/Logo.png");
}

export function imageUrl(url: string) {
  return url.startsWith("/shrimp-shop/")
    ? `${getApiBaseUrl().replace(/\/$/, "")}${url}`
    : url;
}
