import { useId, useState, type FormEvent, type RefObject } from "react";
import { Link } from "react-router-dom";
import type { DeliveryQuote, PaymentMethod, ShopCatalog } from "../../api/shop.api";
import { DeliveryAddressField } from "../ui/DeliveryAddressField";
import { PurchasePanel, type PurchasePanelState } from "./PurchasePanel";
import { conditionName, currency, input, liveDeliveryNotice, primary, productImage, shopNavButton, shopNavIcon, sizeNames, sku, type CartLine } from "./shopPresentation";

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
            <label className="block text-sm">
              Phương thức thanh toán
              <select
                className={input}
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value as PaymentMethod)
                }
              >
                <option value="COD">Thanh toán khi nhận hàng</option>
                {catalog?.bankTransferAvailable && (
                  <option value="BANK_TRANSFER">
                    Chuyển khoản ngân hàng
                  </option>
                )}
              </select>
            </label>
            <button
              className={`${primary} w-full`}
              disabled={!activeQuote || insufficientSelection}
            >
              {saving ? "Đang đặt hàng…" : "Xác nhận đặt hàng"}
            </button>
          </fieldset>
        </form>
      )}
    </PurchasePanel>
  );
}
