import { api } from "../lib/api";

export type ShrimpSize = "small" | "medium" | "adult";
export type ShrimpCondition = "live" | "frozen";
export type PaymentMethod =
  | "COD"
  | "BANK_TRANSFER"
  | "VNPAY"
  | "MOMO";
export type DeliveryResponse = "RECEIVED" | "UNABLE_TO_RECEIVE";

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
  paidAt?: string | null;
  confirmedAt?: string | null;
  paymentTransactionId?: string | null;
  deliveryResponse?: DeliveryResponse | null;
  deliveryReason?: string | null;
  deliveryRespondedAt?: string | null;
  closedAt?: string | null;
  paymentMethod: PaymentMethod;
  bankAccount: { bank: string; number: string; holder: string; bin?: string } | null;
  items: (Omit<CartItem, "condition"> & {
    condition?: ShrimpCondition;
    name: string;
    image?: string | null;
    unit: string;
    unitPrice: number;
  })[];
  createdAt: string;
}

export interface VnpayPaymentUrl {
  paymentUrl: string;
  orderCode: string;
  amount: number;
}

export interface MomoPaymentSession {
  payUrl: string;
  qrCodeUrl: string | null;
  qrDataUrl: string;
  orderCode: string;
  amount: number;
}

export interface BankTransferQr {
  orderId: string;
  code: string;
  total: number;
  bank: string;
  number: string;
  holder: string;
  bin: string | null;
  transferContent: string;
  qrPayload: string | null;
  qrDataUrl: string | null;
}

export interface ShopCatalog {
  products: ShopProduct[];
  bankTransferAvailable: boolean;
  vnpayAvailable?: boolean;
  momoAvailable?: boolean;
  maxLiveKm: number | null;
  addressSearchEnabled?: boolean;
}

export interface AddressSuggestion {
  placeId: string;
  address: string;
}

export interface DeliveryQuote {
  shippingFee: number;
  distanceMeters?: number;
  destinationPlaceId?: string;
  expiresAt: number;
  token: string;
}

export const shopApi = {
  storeAddress: async (signal: AbortSignal) =>
    (await api.get<{ address: string }>("/shrimp-shop/store-address", { signal })).data.address,
  catalog: async (signal?: AbortSignal) =>
    (await api.get<ShopCatalog>("/shrimp-shop/products", { signal })).data,
  orders: async (signal: AbortSignal) =>
    (await api.get<ShopOrder[]>("/shrimp-shop/orders", { signal })).data,
  orderDetail: async (id: string, signal?: AbortSignal) =>
    (await api.get<ShopOrder>(`/shrimp-shop/orders/${encodeURIComponent(id)}`, { signal })).data,
  createVnpayUrl: async (id: string) =>
    (await api.post<VnpayPaymentUrl>(`/shrimp-shop/orders/${encodeURIComponent(id)}/vnpay-url`)).data,
  createMomoPayment: async (id: string) =>
    (await api.post<MomoPaymentSession>(`/shrimp-shop/orders/${encodeURIComponent(id)}/momo-create`)).data,
  bankTransferQr: async (id: string, signal?: AbortSignal) =>
    (await api.get<BankTransferQr>(`/shrimp-shop/orders/${encodeURIComponent(id)}/bank-transfer-qr`, { signal })).data,
  respondToDelivery: async (id: string, response: DeliveryResponse, reason?: string) =>
    (await api.patch<ShopOrder>(`/shrimp-shop/orders/${encodeURIComponent(id)}/delivery-response`, { response, reason })).data,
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
  addressSuggestions: async (input: string, signal: AbortSignal) =>
    (
      await api.post<AddressSuggestion[]>(
        "/shrimp-shop/address-suggestions",
        { input },
        { signal },
      )
    ).data,
  deliveryQuote: async (address: string, hasLive: boolean, signal?: AbortSignal) =>
    (
      await api.post<DeliveryQuote>("/shrimp-shop/delivery-quote", {
        address,
        hasLive,
      }, { signal })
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
