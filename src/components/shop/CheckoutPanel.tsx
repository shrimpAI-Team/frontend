import { useId, useState, type FormEvent, type RefObject } from "react";
import { Link } from "react-router-dom";
import type { DeliveryQuote, PaymentMethod, ShopCatalog } from "../../api/shop.api";
import { DeliveryAddressField } from "../ui/DeliveryAddressField";
import { PurchasePanel, type PurchasePanelState } from "./PurchasePanel";
import { conditionName, currency, input, liveDeliveryNotice, primary, productImage, shopNavButton, shopNavIcon, sizeNames, sku, type CartLine } from "./shopPresentation";

interface PaymentOption {
  id: PaymentMethod;
  title: string;
  description: string;
  badge: string;
  badgeClass: string;
  available: boolean;
}

function PaymentMethodIcon({ id }: { id: PaymentMethod }) {
  if (id === "VNPAY") {
    return (
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-white text-[10px] font-black tracking-tighter shadow-2xs dark:border-sky-800 dark:bg-slate-950"
      >
        <span className="text-[#ED1C24]">VN</span>
        <span className="text-[#005BAA] dark:text-sky-400">PAY</span>
      </span>
    );
  }
  if (id === "MOMO") {
    return (
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 flex-col items-center justify-center rounded-lg bg-[#A50064] text-[9px] leading-none font-extrabold text-white shadow-2xs"
      >
        <span>mo</span>
        <span>mo</span>
      </span>
    );
  }
  if (id === "BANK_TRANSFER") {
    return (
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-300"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <path d="M14 14h3v3h-3zM19 14v3h2M14 20h7M18 18v2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6 9.5v5M18 9.5v5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function getPaymentOptions(catalog?: ShopCatalog): PaymentOption[] {
  const options: PaymentOption[] = [
    {
      id: "COD",
      title: "Thanh toán khi nhận hàng",
      description: "Kiểm tra hàng và thanh toán tiền mặt khi nhận.",
      badge: "COD",
      badgeClass:
        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
      available: true,
    },
    {
      id: "VNPAY",
      title: "Thanh toán qua VNPay",
      description: "Thẻ ATM nội địa, VNPAY-QR, thẻ quốc tế Visa/Mastercard.",
      badge: "VNPAY",
      badgeClass:
        "bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800",
      available: catalog ? Boolean(catalog.vnpayAvailable) : true,
    },
    {
      id: "MOMO",
      title: "Thanh toán qua Ví MoMo",
      description: "Quét mã QR hoặc thanh toán trực tiếp qua ứng dụng MoMo.",
      badge: "MoMo",
      badgeClass:
        "bg-pink-50 text-pink-700 ring-1 ring-pink-200 dark:bg-pink-950/70 dark:text-pink-300 dark:ring-pink-800",
      available: catalog ? Boolean(catalog.momoAvailable) : true,
    },
  ];
  if (catalog?.bankTransferAvailable) {
    options.push({
      id: "BANK_TRANSFER",
      title: "Chuyển khoản ngân hàng (VietQR)",
      description:
        "Quét mã VietQR tự điền số tiền & mã đơn, cửa hàng đối soát.",
      badge: "VietQR",
      badgeClass:
        "bg-teal-50 text-teal-800 ring-1 ring-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-800",
      available: true,
    });
  }
  return options;
}

function RecipientField({ name }: { name: "recipient" | "phone" }) {
  const id = useId();
  const [invalid, setInvalid] = useState(false);
  const phone = name === "phone";
  const message = phone
    ? "Nhập đúng 10 chữ số, bắt đầu bằng số 0."
    : "Tên người nhận phải bắt đầu bằng chữ cái, không có khoảng trắng hoặc ký tự đặc biệt ở đầu.";

  return (
    <div className="text-sm">
      <label htmlFor={id}>{phone ? "Số điện thoại" : "Người nhận"}</label>
      <input
        id={id}
        className={input}
        name={name}
        type={phone ? "tel" : "text"}
        autoComplete={phone ? "shipping tel-national" : "shipping name"}
        inputMode={phone ? "numeric" : undefined}
        maxLength={phone ? undefined : 100}
        pattern={phone ? "0[0-9]{9}" : String.raw`\p{L}.*`}
        title={message}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onBlur={(event) => setInvalid(!event.currentTarget.validity.valid)}
        onInvalid={() => setInvalid(true)}
        onChange={(event) => {
          if (event.currentTarget.validity.valid) setInvalid(false);
        }}
      />
      {invalid && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-red-700 dark:text-red-300">
          {message}
        </p>
      )}
    </div>
  );
}

interface Props extends PurchasePanelState {
  cartUrl: string;
  selectedLines: CartLine[];
  hasLive: boolean;
  catalog?: ShopCatalog;
  address: string;
  onAddressChange: (address: string) => void;
  activeQuote: DeliveryQuote | null;
  needsQuote: boolean;
  quoteError: { message: string; shippingFee?: number } | null;
  quoting: boolean;
  total: number;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  saving: boolean;
  formRef: RefObject<HTMLFormElement | null>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

export function CheckoutPanel({
  cartUrl, selectedLines, hasLive, catalog, address, onAddressChange, activeQuote,
  needsQuote, quoteError, quoting, total, paymentMethod, setPaymentMethod, saving, formRef, onSubmit,
  cartLoading, cartError, checkoutError, insufficientSelection, disabled,
}: Props) {
  return (
    <PurchasePanel
      title="Thông tin giao hàng"
      insufficientSelection={insufficientSelection}
      cartLoading={cartLoading}
      checkoutError={checkoutError}
      emptyMessage={!cartError && !selectedLines.length ? "Hãy quay lại giỏ hàng để chọn sản phẩm cần đặt." : undefined}
      backLink={
        <Link to={cartUrl} className={`${shopNavButton} mb-4 shadow-sm`}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={shopNavIcon}
          >
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>
          Quay lại giỏ hàng
        </Link>
      }
    >
      {selectedLines.length > 0 && (
        <form ref={formRef} onSubmit={onSubmit}>
          <fieldset disabled={disabled} className="space-y-4">
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {selectedLines.map(({ item, product, price }) => (
                <li
                  className="flex items-center gap-3 py-3 text-sm"
                  key={sku(item)}
                >
                  <img
                    src={productImage(product)}
                    alt=""
                    loading="lazy"
                    className="size-12 shrink-0 rounded-lg bg-slate-100 object-cover sm:size-14 dark:bg-slate-800"
                  />
                  <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <div className="min-w-0 break-words">
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {sizeNames[item.size]} ·{" "}
                        {conditionName(item.condition)} · {item.quantity}{" "}
                        {product.unit}
                      </p>
                    </div>
                    <strong>
                      {currency.format(item.quantity * price)}
                    </strong>
                  </div>
                </li>
              ))}
            </ul>
            {hasLive && (
              <p className="text-sm text-amber-800 dark:text-amber-300">
                {liveDeliveryNotice(catalog?.maxLiveKm)}{" "}
                Bạn có thể liên hệ trực tiếp với cửa hàng để trao đổi thêm.
              </p>
            )}
            <RecipientField name="recipient" />
            <RecipientField name="phone" />
            <DeliveryAddressField
              address={address}
              searchEnabled={Boolean(catalog?.addressSearchEnabled)}
              verifiedPlaceId={activeQuote?.destinationPlaceId}
              onChange={onAddressChange}
            />
            <div className="space-y-1 text-sm" aria-live="polite">
              <p>Tiền hàng {currency.format(total)}</p>
              <p>
                Phí vận chuyển{" "}
                {activeQuote
                  ? currency.format(activeQuote.shippingFee)
                  : !needsQuote
                    ? "· Nhập địa chỉ nhận hàng"
                    : quoteError && !quoting
                      ? quoteError.shippingFee === undefined
                        ? "· Chưa xác định được"
                        : `${currency.format(quoteError.shippingFee)} (dự kiến)`
                      : "· Đang tính…"}
              </p>
              {needsQuote && quoteError && !quoting && (
                <p className="text-red-700 dark:text-red-300">{quoteError.message}</p>
              )}
              {activeQuote && (
                <>
                  <p className="border-t border-slate-200 pt-2 font-bold dark:border-slate-700">
                    Tổng cộng{" "}
                    {currency.format(total + activeQuote.shippingFee)}
                  </p>
                </>
              )}
            </div>
            {(() => {
              const paymentOptions = getPaymentOptions(catalog);
              const selectedOption = paymentOptions.find(
                (entry) => entry.id === paymentMethod,
              );
              const canSubmitSelected = selectedOption?.available ?? true;
              return (
                <>
                  <fieldset className="space-y-2.5">
                    <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      Phương thức thanh toán
                    </legend>
                    <div className="grid gap-2.5">
                      {paymentOptions.map((option) => {
                        const selected = paymentMethod === option.id;
                        return (
                          <label
                            key={option.id}
                            className={`group flex items-center gap-3 rounded-xl border p-3.5 transition ${
                              !option.available
                                ? "cursor-not-allowed border-slate-200 bg-slate-50/80 opacity-60 dark:border-slate-800 dark:bg-slate-900/50"
                                : selected
                                  ? "cursor-pointer border-teal-600 bg-teal-50/60 shadow-xs focus-within:ring-2 focus-within:ring-teal-500/40 dark:border-teal-500 dark:bg-teal-950/40"
                                  : "cursor-pointer border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 focus-within:ring-2 focus-within:ring-teal-500/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={option.id}
                              checked={selected}
                              disabled={!option.available}
                              onChange={() => setPaymentMethod(option.id)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition ${
                                selected
                                  ? "border-teal-600 bg-teal-600 dark:border-teal-400 dark:bg-teal-400"
                                  : "border-slate-300 bg-white group-hover:border-slate-400 dark:border-slate-600 dark:bg-slate-800"
                              }`}
                            >
                              {selected && (
                                <span className="size-1.5 rounded-full bg-white dark:bg-slate-950" />
                              )}
                            </span>
                            <PaymentMethodIcon id={option.id} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                  {option.title}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {!option.available && (
                                    <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                      Tạm bảo trì
                                    </span>
                                  )}
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide ${option.badgeClass}`}
                                  >
                                    {option.badge}
                                  </span>
                                </div>
                              </div>
                              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                {option.available
                                  ? option.description
                                  : "Phương thức thanh toán này hiện đang tạm bảo trì."}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                  <button
                    className={`${primary} w-full`}
                    disabled={!activeQuote || insufficientSelection || !canSubmitSelected}
                  >
                    {saving
                      ? "Đang đặt hàng…"
                      : paymentMethod === "VNPAY"
                        ? "Đặt hàng & Thanh toán VNPay"
                        : paymentMethod === "MOMO"
                          ? "Đặt hàng & Thanh toán MoMo"
                          : paymentMethod === "BANK_TRANSFER"
                            ? "Đặt hàng & Xem mã VietQR"
                            : "Xác nhận đặt hàng"}
                  </button>
                </>
              );
            })()}
          </fieldset>
        </form>
      )}
    </PurchasePanel>
  );
}
