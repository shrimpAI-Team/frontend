import { api } from "../lib/api";

export type ShrimpSize = "small" | "medium" | "adult";
export type ShrimpCondition = "live" | "frozen";
export type PaymentMethod = "COD" | "BANK_TRANSFER";

export interface ShopProduct {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  image: string | null;
  gallery?: { slot: number; url: string }[];
  unit: "kg" | "con";
  stockQuantity: number;
  variants: { size: ShrimpSize; price: number }[];
}

export interface CartItem {
  productId: string;
  size: ShrimpSize;
  condition: ShrimpCondition;
  quantity: number;
}

export interface ShopOrder {
  id: string;
  code: string;
  total: number;
  shippingFee: number | null;
  paymentMethod: PaymentMethod;
  bankAccount: { bank: string; number: string; holder: string } | null;
  items: (Omit<CartItem, "condition"> & {
    condition?: ShrimpCondition;
    name: string;
    unit: string;
    unitPrice: number;
  })[];
  createdAt: string;
}

export interface ShopCatalog {
  products: ShopProduct[];
  bankTransferAvailable: boolean;
  maxLiveKm: number | null;
}

export interface DeliveryQuote {
  shippingFee: number;
  distanceMeters: number;
  expiresAt: number;
  token: string;
}

export const shopApi = {
  catalog: async (signal?: AbortSignal) =>
    (await api.get<ShopCatalog>("/shrimp-shop/products", { signal })).data,
  orders: async (signal: AbortSignal) =>
    (await api.get<ShopOrder[]>("/shrimp-shop/orders", { signal })).data,
  cart: async (signal?: AbortSignal) =>
    (await api.get<CartItem[]>("/shrimp-shop/cart", { signal })).data,
  addCartItem: async (item: CartItem) =>
    (await api.post<CartItem[]>("/shrimp-shop/cart", item)).data,
  adjustCartItem: async (
    { productId, size, condition }: CartItem,
    delta: -1 | 1,
  ) =>
    (
      await api.patch<CartItem[]>("/shrimp-shop/cart", {
        productId,
        size,
        condition,
        delta,
      })
    ).data,
  setCartQuantity: async (
    { productId, size, condition }: CartItem,
    quantity: number,
  ) =>
    (
      await api.put<CartItem[]>("/shrimp-shop/cart", {
        productId,
        size,
        condition,
        quantity,
      })
    ).data,
  changeCartSize: async (
    { productId, size, condition }: CartItem,
    newSize: ShrimpSize,
  ) =>
    (
      await api.patch<CartItem[]>("/shrimp-shop/cart/size", {
        productId,
        size,
        condition,
        newSize,
      })
    ).data,
  deliveryQuote: async (address: string, hasLive: boolean) =>
    (
      await api.post<DeliveryQuote>("/shrimp-shop/delivery-quote", {
        address,
        hasLive,
      })
    ).data,
  order: async (data: {
    requestId: string;
    recipient: string;
    phone: string;
    address: string;
    items: CartItem[];
    expectedTotal: number;
    deliveryToken: string;
    fromCart: boolean;
    paymentMethod: PaymentMethod;
  }) => (await api.post<ShopOrder>("/shrimp-shop/orders", data)).data,
};
