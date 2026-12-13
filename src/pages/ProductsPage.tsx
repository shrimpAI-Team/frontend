import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { DeliveryAddressField } from "../components/ui/DeliveryAddressField";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  shopApi,
  type CartItem,
  type DeliveryResponse,
  type DeliveryQuote,
  type PaymentMethod,
  type ShopCatalog,
  type ShopOrder,
  type ShopProduct,
  type ShrimpCondition,
  type ShrimpSize,
} from "../api/shop.api";
import { apiError, getApiBaseUrl } from "../lib/api";
import { shopSpecies } from "../lib/shop-species";

const sizeNames: Record<ShrimpSize, string> = {
  small: "Nhỏ",
  medium: "Vừa",
  adult: "Trưởng thành",
};
const conditionOptions = ["live", "frozen"] as const;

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

const liveDeliveryNotice = (km?: number | null) =>
  km
    ? `Tôm sống chỉ được giao trong phạm vi ${km} km theo đường bộ tính từ cửa hàng.`
    : "Phạm vi giao tôm sống được kiểm tra theo địa chỉ nhận hàng.";
const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});
const card =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const primary =
  "rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50";
const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700";
const optionLabel =
  "block rounded-lg border border-slate-300 px-3 py-2 text-sm peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-checked:text-teal-900 peer-focus-visible:outline-2 peer-focus-visible:outline-teal-600 dark:border-slate-700 dark:peer-checked:bg-teal-950 dark:peer-checked:text-teal-100";
const shopNavButton =
  "group inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 aria-[current=page]:border-teal-600 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-800 motion-safe:transition-[color,background-color,border-color,transform,box-shadow] motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-sm motion-safe:active:translate-y-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-teal-950 dark:hover:text-teal-200 dark:aria-[current=page]:bg-teal-950 dark:aria-[current=page]:text-teal-200";
const shopNavIcon =
  "size-4 shrink-0 text-teal-700 motion-safe:transition-transform motion-safe:group-hover:scale-110 dark:text-teal-300";
const sku = ({
  productId,
  size,
  condition,
}: ShopOrder["items"][number] | CartItem) =>
  `${productId}/${size}/${condition ?? ""}`;
const conditionName = (condition: ShrimpCondition) =>
  condition === "live" ? "Sống" : "Đông lạnh";

function orderRequestId() {
  // getRandomValues also works on the local network when the app uses HTTP.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function productImage(product: ShopProduct) {
  return imageUrl(product.image ?? "/Logo.png");
}

function imageUrl(url: string) {
  return url.startsWith("/shrimp-shop/")
    ? `${getApiBaseUrl().replace(/\/$/, "")}${url}`
    : url;
}

function averageProductPrice(product: ShopProduct): number | null {
  return product.variants.length
    ? Math.round(
        product.variants.reduce((sum, variant) => sum + variant.price, 0) /
          product.variants.length,
      )
    : null;
}

function ProductCard({
  product,
  suggested,
  search,
}: {
  product: ShopProduct;
  suggested: boolean;
  search: string;
}) {
  const averagePrice = averageProductPrice(product);
  const soldOut = product.stockQuantity <= 0;
  const content = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={productImage(product)}
          alt=""
          loading="lazy"
          className={`h-full w-full object-cover ${soldOut ? "opacity-65 grayscale" : "transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"}`}
        />
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 py-2 text-center text-sm font-bold text-white">
            Hết hàng
          </span>
        )}
        {suggested && (
          <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-teal-800 shadow-sm">
            Theo kết quả nhận diện
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h2 className="font-bold leading-tight group-hover:text-teal-700 dark:group-hover:text-teal-300 sm:text-lg">
          {product.name}
        </h2>
        <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
          {product.scientificName}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm">
          {averagePrice !== null ? (
            <div className="space-y-0.5">
              <p className="font-bold text-teal-800 dark:text-teal-300">
                {currency.format(averagePrice)}{" "}
                <span className="font-normal">/ {product.unit}</span>
              </p>
              {!soldOut && (
                <p className="text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  Còn {product.stockQuantity.toLocaleString("vi-VN")}{" "}
                  {product.unit}
                </p>
              )}
            </div>
          ) : (
            <p className="text-slate-600 dark:text-slate-400">Chỉ tra cứu</p>
          )}
          {!soldOut && (
            <span
              className="font-medium text-slate-600 group-hover:text-teal-700 dark:text-slate-300"
              aria-hidden="true"
            >
              Chi tiết →
            </span>
          )}
        </div>
      </div>
    </>
  );
  return (
    <article
      className={`${card} overflow-hidden ${soldOut ? "bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300" : "transition-shadow hover:shadow-lg"}`}
    >
      {soldOut ? (
        <div className="flex h-full flex-col">{content}</div>
      ) : (
        <Link
          to={{ pathname: `/products/${product.id}`, search }}
          className="group flex h-full flex-col rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600"
          aria-label={`Xem chi tiết ${product.name}`}
        >
          {content}
        </Link>
      )}
    </article>
  );
}

function ProductGallery({ product }: { product: ShopProduct }) {
  const [selectedSlot, setSelectedSlot] = useState(0);
  const main = { slot: 0, url: productImage(product) };
  const images = [
    ...(product.image ? [main] : []),
    ...(product.gallery ?? []).map(({ slot, url }) => ({
      slot,
      url: imageUrl(url),
    })),
  ];
  const selected =
    images.find(({ slot }) => slot === selectedSlot) ?? images[0] ?? main;

  return (
    <figure className="min-w-0">
      <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        <img
          key={selected.url}
          src={selected.url}
          alt={`${product.name} · ${selected.slot ? `Ảnh phụ ${selected.slot}` : "Ảnh chính"}`}
          className="h-full w-full object-contain"
        />
      </div>
      {images.length > 1 && (
        <div
          role="group"
          aria-label="Chọn ảnh sản phẩm"
          className="mt-3 grid max-w-md grid-cols-4 gap-2 sm:gap-3"
        >
          {images.map(({ slot, url }) => (
            <button
              key={slot}
              type="button"
              aria-label={slot ? `Xem ảnh phụ ${slot}` : "Xem ảnh chính"}
              aria-pressed={selected.slot === slot}
              onClick={() => setSelectedSlot(slot)}
              className="aspect-square overflow-hidden rounded-lg border-2 border-slate-200 bg-slate-100 transition-colors hover:border-teal-500 aria-pressed:border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:aria-pressed:border-teal-400"
            >
              <img
                src={url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}

function ProductDetail({
  product,
  add,
  saving,
  maxLiveKm,
}: {
  product: ShopProduct;
  add: (item: CartItem, checkout: boolean) => void;
  saving: boolean;
  maxLiveKm: number | null;
}) {
  const [size, setSize] = useState<ShrimpSize>(
    product.variants.find(({ size }) => size === "medium")?.size ??
      product.variants[0]?.size ??
      "medium",
  );
  const [quantity, setQuantity] = useState(1);
  const liveOnly = product.id === "tep_kieng";
  const [condition, setCondition] = useState<ShrimpCondition>(liveOnly ? "live" : "frozen");
  const variant = product.variants.find((entry) => entry.size === size);
  const details = shopSpecies[product.id];
  const description = product.description;
  const soldOut = product.stockQuantity <= 0;
  const maxQuantity = Math.min(99, product.stockQuantity);
  let quantityError = "";
  if (!Number.isInteger(quantity) || quantity < 1) {
    quantityError = `Vui lòng nhập số nguyên từ 1 ${product.unit} trở lên.`;
  } else if (quantity > maxQuantity) {
    quantityError =
      product.stockQuantity <= 99
        ? `Sản phẩm chỉ còn ${product.stockQuantity} ${product.unit}. Vui lòng giảm số lượng.`
        : `Bạn có thể mua tối đa ${maxQuantity} ${product.unit} cho mỗi lựa chọn.`;
  }

  return (
    <article className="space-y-6">
      <div className={`${card} grid gap-5 p-4 sm:p-6 lg:grid-cols-2 lg:gap-8`}>
        <ProductGallery key={product.id} product={product} />
        <div className="min-w-0 space-y-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">
              {product.scientificName}
            </p>
          </div>
          {description && (
            <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {description}
            </p>
          )}
          {variant && !soldOut ? (
            <form
              noValidate
              className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800"
              onSubmit={(event) => {
                event.preventDefault();
                if (quantityError || saving) return;
                const submitter = (event.nativeEvent as SubmitEvent).submitter;
                add(
                  { productId: product.id, size, condition, quantity },
                  submitter instanceof HTMLButtonElement &&
                    submitter.value === "buy",
                );
              }}
            >
              <p
                className="text-2xl font-black text-teal-800 dark:text-teal-300"
                aria-live="polite"
              >
                {currency.format(variant.price)}{" "}
                <span className="text-sm font-medium">/ {product.unit}</span>
              </p>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Loại tôm</legend>
                <div className="flex flex-wrap gap-2">
                  {(liveOnly ? (["live"] as const) : conditionOptions).map((value) => (
                    <label key={value} className="cursor-pointer">
                      <input
                        type="radio"
                        className="peer sr-only"
                        name="condition"
                        value={value}
                        checked={condition === value}
                        onChange={() => setCondition(value)}
                      />
                      <span className={optionLabel}>
                        {conditionName(value)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div aria-live="polite">
                {condition === "frozen" ? (
                  <div className="rounded-xl bg-slate-100 px-3 py-2.5 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <h2 className="font-bold">Tình trạng &amp; bảo quản</h2>
                    <p>Đông lạnh — Bảo quản đông lạnh</p>
                  </div>
                ) : (
                  <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    <strong>Chú ý</strong> · {liveDeliveryNotice(maxLiveKm)}
                  </p>
                )}
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Cỡ tôm</legend>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((entry) => (
                    <label key={entry.size} className="cursor-pointer">
                      <input
                        type="radio"
                        className="peer sr-only"
                        name="size"
                        value={entry.size}
                        checked={size === entry.size}
                        onChange={() => setSize(entry.size)}
                      />
                      <span className={optionLabel}>
                        {sizeNames[entry.size]}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="flex flex-wrap items-end justify-between gap-3 text-sm">
                <label>
                  {product.unit === "kg" ? "Số kg" : "Số con"}
                  <input
                    required
                    type="number"
                    min={1}
                    max={maxQuantity}
                    aria-invalid={Boolean(quantityError)}
                    aria-describedby={
                      quantityError ? "product-quantity-error" : undefined
                    }
                    value={quantity || ""}
                    onChange={(event) =>
                      setQuantity(Number(event.target.value))
                    }
                    className={`${input} block max-w-24`}
                  />
                </label>
                {!quantityError && (
                  <p className="font-semibold">
                    Tạm tính {currency.format(variant.price * quantity)}
                  </p>
                )}
              </div>
              <p
                id="product-quantity-error"
                aria-live="polite"
                className="text-sm text-rose-700 empty:hidden dark:text-rose-300"
              >
                {quantityError}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  className="flex-1 rounded-xl border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-50 dark:text-teal-300 dark:hover:bg-teal-950"
                  disabled={saving || Boolean(quantityError)}
                >
                  Thêm vào giỏ
                </button>
                <button
                  value="buy"
                  className={`${primary} flex-1`}
                  disabled={saving || Boolean(quantityError)}
                >
                  Mua ngay
                </button>
              </div>
            </form>
          ) : (
            <p className="rounded-xl bg-slate-100 p-3 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {soldOut ? "Hết hàng" : "Sản phẩm hiện chưa mở bán."}
            </p>
          )}
        </div>
      </div>
      {details && (
        <section className={`${card} p-5 sm:p-6`}>
          <h2 className="text-xl font-bold">Thông tin chi tiết</h2>
          <dl className="mt-4 grid gap-4 text-sm leading-relaxed sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Đặc điểm nhận biết</dt>
              <dd className="mt-1 text-slate-600 dark:text-slate-300">
                {details.identification}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Môi trường sống</dt>
              <dd className="mt-1 text-slate-600 dark:text-slate-300">
                {details.habitat}
              </dd>
            </div>
          </dl>
          <a
            href={details.reference.url}
            className="mt-4 inline-block text-sm text-teal-800 underline dark:text-teal-300"
          >
            {details.reference.label}
          </a>
        </section>
      )}
    </article>
  );
}

function OrderDeliveryActions({ order, onChange }: { order: ShopOrder; onChange: (order: ShopOrder) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState<DeliveryResponse>();
  const [reasonOpen, setReasonOpen] = useState(false);

  async function respond(response: DeliveryResponse) {
    if (sending || order.closedAt || order.deliveryResponse) return;
    const feedback = reason.trim();
    if (response === "UNABLE_TO_RECEIVE" && !feedback) {
      setError("Vui lòng nhập lý do không thể nhận hàng.");
      return;
    }
    setError("");
    setSending(response);
    try {
      const updated = await shopApi.respondToDelivery(order.id, response, response === "UNABLE_TO_RECEIVE" ? feedback : undefined);
      dialog.current?.close();
      onChange(updated);
    } catch (cause) {
      setError(apiError(cause, "Chưa gửi được phản hồi. Vui lòng thử lại."));
    } finally {
      setSending(undefined);
    }
  }

  if (order.closedAt) {
    return <p className="rounded-lg bg-rose-50 px-3 py-2 font-semibold text-rose-800 dark:bg-rose-950 dark:text-rose-200">Đơn hàng của bạn đã được hủy.</p>;
  }
  if (order.deliveryResponse === "RECEIVED") {
    return <p className="rounded-lg bg-teal-50 px-3 py-2 font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">Bạn đã xác nhận nhận được hàng.</p>;
  }
  if (order.deliveryResponse === "UNABLE_TO_RECEIVE") {
    return (
      <div className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
        <p className="font-semibold">Đã báo cho cửa hàng rằng bạn không thể nhận hàng.</p>
        {order.deliveryReason && <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{order.deliveryReason}</p>}
      </div>
    );
  }

  return (
    <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={shopNavButton} disabled={Boolean(sending)}
          onClick={() => void respond("RECEIVED")}>
          {sending === "RECEIVED" ? "Đang gửi…" : "Đã nhận được hàng"}
        </button>
        <button type="button" className={shopNavButton} disabled={Boolean(sending)}
          onClick={() => {
            setError("");
            dialog.current?.showModal();
            setReasonOpen(true);
          }}>
          Không thể nhận hàng
        </button>
      </div>
      {error && !reasonOpen && <p role="alert" className="mt-2 text-rose-700 dark:text-rose-300">{error}</p>}
      <dialog ref={dialog} aria-labelledby={title}
        onClose={() => setReasonOpen(false)}
        onCancel={(event) => { if (sending) event.preventDefault(); else setError(""); }}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:bg-slate-900 dark:text-slate-100">
        <h3 id={title} className="text-lg font-bold">Không thể nhận hàng</h3>
        <form className="mt-4 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          void respond("UNABLE_TO_RECEIVE");
        }}>
          <label className="block">
            Lý do bạn không thể nhận đơn {order.code}
            <textarea autoFocus required rows={3} maxLength={500} value={reason}
              className={input} disabled={Boolean(sending)}
              onChange={(event) => setReason(event.target.value)} />
          </label>
          {error && <p role="alert" className="text-rose-700 dark:text-rose-300">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={shopNavButton} disabled={Boolean(sending)}
              onClick={() => { dialog.current?.close(); setError(""); }}>Hủy</button>
            <button type="submit" disabled={Boolean(sending)}
              className="rounded-xl bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
              {sending ? "Đang gửi…" : "Gửi lý do"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

function OrderSummary({ order, products, onChange }: { order: ShopOrder; products?: ShopProduct[]; onChange: (order: ShopOrder) => void }) {
  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const cashOnDelivery = order.paymentMethod === "COD";
  const firstProductId = order.items[0]?.productId;
  const singleProduct = firstProductId && order.items.every(({ productId }) => productId === firstProductId)
    ? products?.find(({ id }) => id === firstProductId)
    : undefined;
  return (
    <article className={`${card} overflow-hidden text-sm`}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-0">
          <h2 className="break-words text-base font-bold">Đơn {order.code}</h2>
          <time dateTime={order.createdAt} className="mt-1 block text-slate-600 dark:text-slate-400">
            {new Date(order.createdAt).toLocaleString("vi-VN")}
          </time>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1 font-medium text-teal-800 dark:bg-teal-950 dark:text-teal-200">
          {cashOnDelivery ? "Thanh toán khi nhận hàng" : "Chuyển khoản ngân hàng"}
        </span>
      </header>
      <ul className="divide-y divide-slate-100 px-4 sm:px-6 dark:divide-slate-800">
        {order.items.map((item) => {
          const product = products?.find(({ id }) => id === item.productId);
          const fallback = item.productId === "the_chan_trang"
            ? "/shrimp_sample.jpg"
            : shopSpecies[item.productId] ? `/products/${item.productId}.jpg` : "/Logo.png";
          return (
            <li key={sku(item)} className="flex items-center gap-3 py-4 sm:gap-4">
              <img
                src={imageUrl(item.image ?? product?.image ?? fallback)}
                alt=""
                loading="lazy"
                className="size-16 shrink-0 rounded-xl bg-slate-100 object-cover sm:size-20 dark:bg-slate-800"
                onError={(event) => {
                  const image = event.currentTarget;
                  if (image.getAttribute("src") !== fallback) image.src = fallback;
                }}
              />
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <div className="min-w-0 break-words">
                  <p className="font-semibold">{item.name}</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">
                    {sizeNames[item.size]}
                    {item.condition && ` · ${conditionName(item.condition)}`} · {item.quantity} {item.unit}
                  </p>
                  {!singleProduct && product && (
                    <Link
                      to={`/products/${encodeURIComponent(product.id)}`}
                      aria-label={`Xem chi tiết sản phẩm ${item.name}`}
                      className={`${shopNavButton} mt-2`}
                    >
                      Xem chi tiết sản phẩm
                    </Link>
                  )}
                </div>
                <strong>{currency.format(item.unitPrice * item.quantity)}</strong>
              </div>
            </li>
          );
        })}
      </ul>
      <footer className="space-y-4 border-t border-slate-200 px-4 py-4 sm:px-6 dark:border-slate-800">
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-end">
        {singleProduct && (
          <Link
            to={`/products/${encodeURIComponent(singleProduct.id)}`}
            className={`${shopNavButton} self-start sm:self-end`}
          >
            Xem chi tiết sản phẩm
          </Link>
        )}
        <dl className="space-y-2 sm:ml-auto sm:w-full sm:max-w-xs">
          <div className="flex justify-between gap-3">
            <dt>Tiền hàng</dt><dd>{currency.format(subtotal)}</dd>
          </div>
          {order.shippingFee != null && (
            <div className="flex justify-between gap-3">
              <dt>Phí vận chuyển</dt><dd>{currency.format(order.shippingFee)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-3 border-t border-slate-200 pt-2 text-base font-bold dark:border-slate-700">
            <dt>Tổng cộng</dt><dd className="text-teal-800 dark:text-teal-200">{currency.format(order.total)}</dd>
          </div>
        </dl>
        </div>
        {!order.closedAt && !cashOnDelivery && order.bankAccount && (
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
          <dl className="space-y-1">
            <div>
              <dt className="inline font-semibold">Ngân hàng </dt>
              <dd className="inline">{order.bankAccount.bank}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Số tài khoản </dt>
              <dd className="inline">{order.bankAccount.number}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Chủ tài khoản </dt>
              <dd className="inline">{order.bankAccount.holder}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Nội dung chuyển khoản </dt>
              <dd className="inline">{order.code}</dd>
            </div>
          </dl>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Chuyển khoản cần được người bán đối soát.
          </p>
          </div>
        )}
        <OrderDeliveryActions order={order} onChange={onChange} />
      </footer>
    </article>
  );
}

function CartQuantityInput({
  quantity,
  label,
  unit,
  onSave,
}: {
  quantity: number;
  label: string;
  unit: string;
  onSave: (value: number) => Promise<void>;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  async function commit() {
    if (draft === null || draft === "" || Number(draft) === quantity) {
      setDraft(null);
      return;
    }
    await onSave(Number(draft));
    setDraft(null);
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={`Số lượng ${label} (${unit})`}
      maxLength={2}
      size={2}
      value={draft ?? String(quantity)}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => {
        if (/^\d{0,2}$/.test(event.target.value)) setDraft(event.target.value);
      }}
      onBlur={() => void commit()}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
        if (event.key === "Escape") setDraft(null);
      }}
      className="h-9 w-12 border-x border-slate-300 bg-transparent px-1 text-center focus:outline-2 focus:-outline-offset-2 focus:outline-teal-600 dark:border-slate-700"
    />
  );
}

export default function ProductsPage() {
  const [params] = useSearchParams();
  const { productId } = useParams();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<ShopCatalog>();
  const [priceSort, setPriceSort] = useState("default");
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(
    () => new Set(),
  );
  const [cartLoading, setCartLoading] = useState(true);
  const [cartSaving, setCartSaving] = useState(false);
  const [cartError, setCartError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [saving, setSaving] = useState(false);
  const [address, setAddress] = useState("");
  const [quoting, setQuoting] = useState(false);
  const [quoteRefresh, setQuoteRefresh] = useState(0);
  const [quoteError, setQuoteError] = useState<{ message: string; shippingFee?: number } | null>(null);
  const [quote, setQuote] = useState<
    (DeliveryQuote & { address: string; hasLive: boolean }) | null
  >(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [catalogError, setCatalogError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [confirmed, setConfirmed] = useState<ShopOrder>();
  const formRef = useRef<HTMLFormElement>(null);
  const request = useRef<{ payload: string; id: string }>(null);

  useEffect(() => {
    const controller = new AbortController();
    shopApi
      .catalog(controller.signal)
      .then(setCatalog)
      .catch((error) => {
        if (!controller.signal.aborted)
          setCatalogError(apiError(error, "Không tải được danh mục."));
      });
    shopApi
      .cart(controller.signal)
      .then(setCart)
      .catch((error) => {
        if (!controller.signal.aborted)
          setCartError(apiError(error, "Không tải được giỏ hàng."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setCartLoading(false);
      });
    return () => controller.abort();
  }, []);

  const view = params.get("view");
  useEffect(() => {
    if (productId || view !== "orders") return;
    let request: AbortController | undefined;
    function refreshOrders() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      shopApi.orders(controller.signal).then((list) => {
        if (controller.signal.aborted) return;
        setOrders((current) => {
          const previous = new Map(current.map((order) => [order.id, order]));
          return list.map((order) => {
            const saved = previous.get(order.id);
            return {
              ...order,
              closedAt: order.closedAt ?? saved?.closedAt,
              deliveryResponse: order.deliveryResponse ?? saved?.deliveryResponse,
              deliveryReason: order.deliveryReason ?? saved?.deliveryReason,
              deliveryRespondedAt: order.deliveryRespondedAt ?? saved?.deliveryRespondedAt,
            };
          });
        });
        setOrdersError("");
      }).catch((error) => {
        if (!controller.signal.aborted)
          setOrdersError(apiError(error, "Không tải được đơn hàng."));
      }).finally(() => {
        if (!controller.signal.aborted) setOrdersLoading(false);
      });
    }
    refreshOrders();
    const timer = window.setInterval(refreshOrders, 30_000);
    window.addEventListener("focus", refreshOrders);
    return () => {
      request?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshOrders);
    };
  }, [productId, view]);
  const suggestions = params.get("species");
  const suggested = new Set(suggestions?.split(","));
  const search = suggestions
    ? `?species=${encodeURIComponent(suggestions)}`
    : "";
  const products = [...(catalog?.products ?? [])].sort((a, b) => {
    if (priceSort === "default") {
      return Number(suggested.has(b.id)) - Number(suggested.has(a.id));
    }

    const first = averageProductPrice(a);
    const second = averageProductPrice(b);
    if (first === null || second === null) {
      return Number(first === null) - Number(second === null);
    }
    return priceSort === "ascending" ? first - second : second - first;
  });
  const currentProduct = products.find(({ id }) => id === productId);
  const cartUrl = `/products${search ? `${search}&` : "?"}view=cart`;
  const checkoutUrl = cartUrl.replace(/view=cart$/, "view=checkout");
  const inCheckout = view === "checkout";
  const inCart = view === "cart" || inCheckout;
  const ordersUrl = `/products${search ? `${search}&` : "?"}view=orders`;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [productId, view]);
  const lines = cart.flatMap((item) => {
    const product = catalog?.products.find(
      (entry) => entry.id === item.productId,
    );
    const variant = product?.variants.find(({ size }) => size === item.size);
    return product && variant ? [{ item, product, price: variant.price }] : [];
  });
  const availableLines = lines.filter(
    ({ item, product }) => item.quantity <= product.stockQuantity,
  );
  const selectedLines = availableLines.filter(({ item }) =>
    selectedItems.has(sku(item)),
  );
  const itemsToOrder = selectedLines.map(({ item }) => item);
  const allSelected =
    availableLines.length > 0 && selectedLines.length === availableLines.length;
  const selectedQuantities = new Map<string, number>();
  for (const { item } of selectedLines) {
    selectedQuantities.set(
      item.productId,
      (selectedQuantities.get(item.productId) ?? 0) + item.quantity,
    );
  }
  const insufficientSelection = selectedLines.some(
    ({ product }) =>
      (selectedQuantities.get(product.id) ?? 0) > product.stockQuantity,
  );
  const total = selectedLines.reduce(
    (sum, { item, price }) => sum + item.quantity * price,
    0,
  );
  const hasLive = itemsToOrder.some(({ condition }) => condition === "live");
  const destination = address.trim();
  const needsQuote = inCheckout && selectedLines.length > 0 && destination.length >= 8;
  const activeQuote =
    quote?.address === destination && quote.hasLive === hasLive
      ? quote
      : null;

  useEffect(() => {
    if (!needsQuote) return;
    const controller = new AbortController();
    let expiryTimer: number | undefined;
    const pending = window.setTimeout(async () => {
      setQuote(null);
      setQuoteError(null);
      setQuoting(true);
      try {
        const result = await shopApi.deliveryQuote(destination, hasLive, controller.signal);
        if (controller.signal.aborted) return;
        setQuote({ ...result, address: destination, hasLive });
        expiryTimer = window.setTimeout(() => {
          setQuote(null);
          setQuoteRefresh((current) => current + 1);
        }, Math.max(result.expiresAt - Date.now(), 1000));
      } catch (error) {
        if (!controller.signal.aborted) {
          setQuoteError({
            message: apiError(error, "Chưa tính được phí vận chuyển."),
            shippingFee: isAxiosError<{ shippingFee?: number }>(error)
              ? error.response?.data?.shippingFee
              : undefined,
          });
        }
      } finally {
        if (!controller.signal.aborted) setQuoting(false);
      }
    }, 450);
    return () => {
      controller.abort();
      window.clearTimeout(pending);
      window.clearTimeout(expiryTimer);
    };
  }, [needsQuote, destination, hasLive, quoteRefresh]);

  async function retryCart() {
    setCartLoading(true);
    setCartError("");
    try {
      setCart(await shopApi.cart());
    } catch (error) {
      setCartError(apiError(error, "Không tải được giỏ hàng."));
    } finally {
      setCartLoading(false);
    }
  }

  async function add(item: CartItem, openCheckout: boolean) {
    if (cartSaving || cartLoading || cartError || saving) return;
    setCartSaving(true);
    try {
      setCart(await shopApi.addCartItem(item));
      setConfirmed(undefined);
      const product = catalog?.products.find(
        (entry) => entry.id === item.productId,
      );
      setNotice(
        `Đã thêm ${product?.name} cỡ ${sizeNames[item.size].toLowerCase()} · ${conditionName(item.condition)} vào giỏ.`,
      );
      if (openCheckout) {
        setSelectedItems(new Set([sku(item)]));
        setQuote(null);
        setCheckoutError("");
        navigate(cartUrl);
      }
    } catch (error) {
      setNotice(apiError(error, "Không thêm được sản phẩm vào giỏ."));
    } finally {
      setCartSaving(false);
    }
  }

  function changeSelection(next: Set<string>) {
    setSelectedItems(next);
    setConfirmed(undefined);
    setQuote(null);
    setCheckoutError("");
  }

  async function updateCart(
    update: () => Promise<CartItem[]>,
    moved?: { from: string; to: string },
  ) {
    if (cartSaving || saving) return;
    setCartSaving(true);
    setCheckoutError("");
    try {
      const updated = await update();
      setCart(updated);
      const remaining = new Set(updated.map(sku));
      const next = new Set(
        [...selectedItems].filter((key) => remaining.has(key)),
      );
      if (moved && selectedItems.has(moved.from) && remaining.has(moved.to))
        next.add(moved.to);
      changeSelection(next);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409)
        await retryCart();
      setCheckoutError(
        apiError(error, "Không cập nhật được sản phẩm trong giỏ."),
      );
    } finally {
      setCartSaving(false);
    }
  }

  function adjustQuantity(
    item: CartItem,
    change: { delta: -1 | 1 } | { quantity: number },
  ) {
    return updateCart(() =>
      "delta" in change
        ? shopApi.adjustCartItem(item, change.delta)
        : shopApi.setCartQuantity(item, change.quantity),
    );
  }

  function changeSize(item: CartItem, size: ShrimpSize) {
    if (item.size === size) return;
    void updateCart(() => shopApi.changeCartSize(item, size), {
      from: sku(item),
      to: sku({ ...item, size }),
    });
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      saving ||
      cartSaving ||
      cartLoading ||
      cartError ||
      !itemsToOrder.length ||
      insufficientSelection
    )
      return;
    if (!activeQuote || activeQuote.expiresAt <= Date.now()) {
      setQuote(null);
      setQuoteRefresh((current) => current + 1);
      return;
    }
    const form = new FormData(event.currentTarget);
    const data = {
      recipient: String(form.get("recipient")).trim(),
      phone: String(form.get("phone")).trim(),
      address: address.trim(),
      paymentMethod,
      items: itemsToOrder,
      expectedTotal: total + activeQuote.shippingFee,
    };
    const payload = JSON.stringify(data);
    if (request.current?.payload !== payload)
      request.current = { payload, id: orderRequestId() };
    setSaving(true);
    setCheckoutError("");
    try {
      const order = await shopApi.order({
        ...data,
        deliveryToken: activeQuote.token,
        fromCart: true,
        requestId: request.current.id,
      });
      setConfirmed(order);
      setOrders((current) => [
        order,
        ...current.filter((entry) => entry.id !== order.id),
      ]);
      const purchased = new Map(
        itemsToOrder.map((item) => [sku(item), item.quantity]),
      );
      setSelectedItems(new Set());
      navigate(ordersUrl, { replace: true });
      setCart((current) =>
        current.flatMap((item) => {
          const quantity = item.quantity - (purchased.get(sku(item)) ?? 0);
          return quantity > 0 ? [{ ...item, quantity }] : [];
        }),
      );
      setAddress("");
      setQuote(null);
      setNotice("");
      request.current = null;
      formRef.current?.reset();
      await retryCart();
    } catch (error) {
      setCheckoutError(apiError(error, "Chưa thể đặt hàng. Vui lòng thử lại."));
      if (isAxiosError(error) && error.response?.status === 409) {
        if (error.response.data?.code === "DELIVERY_QUOTE_REQUIRED") {
          setQuote(null);
          setQuoteRefresh((current) => current + 1);
          return;
        }
        try {
          const [latest, savedCart] = await Promise.all([
            shopApi.catalog(),
            shopApi.cart(),
          ]);
          setCatalog(latest);
          setCart(savedCart);
        } catch {
          setCheckoutError("Chưa cập nhật được giỏ hàng. Vui lòng thử lại.");
        }
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <Link
          to={{ pathname: "/products", search }}
          aria-current={
            !productId && view !== "orders" && !inCart ? "page" : undefined
          }
          className={shopNavButton}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={shopNavIcon}
          >
            <rect x="3" y="3" width="7" height="7" rx="1.3" />
            <rect x="14" y="3" width="7" height="7" rx="1.3" />
            <rect x="3" y="14" width="7" height="7" rx="1.3" />
            <rect x="14" y="14" width="7" height="7" rx="1.3" />
          </svg>
          Danh mục sản phẩm
        </Link>
        <nav
          aria-label="Cửa hàng"
          className="flex flex-wrap items-center gap-2 text-sm font-semibold"
        >
          <Link
            to={ordersUrl}
            aria-current={view === "orders" ? "page" : undefined}
            className={shopNavButton}
          >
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
              <rect x="5" y="3" width="14" height="18" rx="2" />
              <path d="M9 8h6m-6 4h6m-6 4h4" />
            </svg>
            Đơn của tôi
          </Link>
          <Link
            to={cartUrl}
            aria-current={inCart ? "page" : undefined}
            aria-label={`Giỏ hàng (${cart.length})`}
            className={shopNavButton}
          >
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
              <path d="M2 3h3l2.4 11.2a1 1 0 0 0 1 .8h10.3a1 1 0 0 0 1-.8L22 7H6" />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            Giỏ hàng
            <span
              aria-hidden="true"
              className="min-w-5 rounded-full bg-teal-100 px-1.5 text-center text-xs leading-5 text-teal-900 tabular-nums dark:bg-teal-900 dark:text-teal-100"
            >
              {cart.length}
            </span>
          </Link>
        </nav>
      </header>
      <p
        role="status"
        className="text-sm text-teal-700 empty:hidden dark:text-teal-300"
      >
        {notice}
      </p>
      {catalogError ? (
        <p role="alert">{catalogError}</p>
      ) : (
        !catalog && <p role="status">Đang tải sản phẩm…</p>
      )}
      {cartError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm text-rose-700 dark:text-rose-300"
        >
          {cartError}
          <button
            type="button"
            className="font-semibold underline"
            onClick={retryCart}
          >
            Tải lại giỏ hàng
          </button>
        </div>
      )}
      {catalog &&
        (currentProduct ? (
          <ProductDetail
            key={currentProduct.id}
            product={currentProduct}
            add={add}
            saving={saving || cartLoading || cartSaving || Boolean(cartError)}
            maxLiveKm={catalog.maxLiveKm}
          />
        ) : productId ? (
          <section className={`${card} p-5`}>
            <h1 className="text-xl font-bold">Không tìm thấy sản phẩm</h1>
          </section>
        ) : (
          !inCart &&
          view !== "orders" && (
            <section aria-label="Danh mục">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                  Sản phẩm tôm
                </h1>
                <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  Sắp xếp theo giá
                  <select
                    value={priceSort}
                    onChange={(event) => setPriceSort(event.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="default">Mặc định</option>
                    <option value="ascending">Thấp đến cao</option>
                    <option value="descending">Cao đến thấp</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 sm:gap-5">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    search={search}
                    suggested={suggested.has(product.id)}
                  />
                ))}
              </div>
            </section>
          )
        ))}
      {!productId && inCart && (
        <section id="cart" className={`${card} mx-auto max-w-2xl p-5 sm:p-7`}>
          <h1 className="mb-4 text-2xl font-bold">
            {inCheckout ? "Thông tin giao hàng" : "Giỏ hàng"}
          </h1>
          {insufficientSelection && (
            <p
              role="alert"
              className="mt-3 text-sm text-rose-700 dark:text-rose-300"
            >
              Tổng số lượng đã chọn của một sản phẩm vượt tồn kho. Hãy giảm số
              lượng hoặc bỏ chọn bớt.
            </p>
          )}
          {inCheckout && (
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
          )}
          {cartLoading ? (
            <p role="status" className="text-sm text-slate-500">
              Đang tải giỏ hàng…
            </p>
          ) : (
            !cartError &&
            !inCheckout &&
            !lines.length && (
              <p className="text-sm text-slate-500">Giỏ hàng đang trống.</p>
            )
          )}
          {checkoutError && (
            <p
              role="alert"
              className="my-3 text-sm text-rose-700 dark:text-rose-300"
            >
              {checkoutError}
            </p>
          )}
          {!inCheckout && lines.length > 0 && (
            <fieldset
              disabled={
                saving || cartSaving || cartLoading || Boolean(cartError)
              }
              className="space-y-4"
            >
              <label className="flex items-center gap-3 border-b border-slate-200 pb-3 text-sm font-semibold dark:border-slate-800">
                <input
                  type="checkbox"
                  className="size-4 shrink-0 accent-teal-700"
                  checked={allSelected}
                  disabled={!availableLines.length}
                  onChange={(event) =>
                    changeSelection(
                      new Set(
                        event.target.checked
                          ? availableLines.map(({ item }) => sku(item))
                          : [],
                      ),
                    )
                  }
                />
                Chọn tất cả
              </label>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {lines.map(({ item, product, price }) => {
                  const key = sku(item);
                  const label = `${product.name} · ${sizeNames[item.size]} · ${conditionName(item.condition)}`;
                  return (
                    <li
                      className="flex items-start gap-3 py-3 text-sm"
                      key={key}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Chọn ${label}`}
                        className="mt-1 size-4 shrink-0 accent-teal-700"
                        checked={
                          item.quantity <= product.stockQuantity &&
                          selectedItems.has(key)
                        }
                        disabled={item.quantity > product.stockQuantity}
                        onChange={(event) => {
                          const next = new Set(selectedItems);
                          if (event.target.checked) next.add(key);
                          else next.delete(key);
                          changeSelection(next);
                        }}
                      />
                      <Link
                        to={{ pathname: `/products/${product.id}`, search }}
                        className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-teal-600"
                        aria-label={`Xem chi tiết ${product.name}`}
                      >
                        <img
                          src={productImage(product)}
                          alt=""
                          loading="lazy"
                          className="size-14 rounded-lg bg-slate-100 object-cover sm:size-20 dark:bg-slate-800"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 break-words">
                          <p className="font-semibold">{label}</p>
                          <p>{currency.format(item.quantity * price)}</p>
                          {item.quantity > product.stockQuantity && (
                            <p className="font-semibold text-slate-500 dark:text-slate-400">
                              {product.stockQuantity === 0
                                ? "Hết hàng"
                                : `Chỉ còn ${product.stockQuantity} ${product.unit}`}
                            </p>
                          )}
                          <div
                            role="group"
                            aria-label={`Cỡ tôm cho ${label}`}
                            className="mt-2 flex flex-wrap gap-1.5"
                          >
                            {product.variants.map(({ size }) => (
                              <button
                                key={size}
                                type="button"
                                aria-pressed={item.size === size}
                                disabled={product.stockQuantity <= 0}
                                onClick={() => changeSize(item, size)}
                                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:border-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 aria-pressed:border-teal-600 aria-pressed:bg-teal-50 aria-pressed:text-teal-900 dark:border-slate-700 dark:aria-pressed:border-teal-500 dark:aria-pressed:bg-teal-950 dark:aria-pressed:text-teal-100"
                              >
                                {sizeNames[size]}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div
                          role="group"
                          aria-label={`Số lượng ${label}`}
                          className="inline-flex shrink-0 items-center overflow-hidden rounded-lg border border-slate-300 tabular-nums dark:border-slate-700"
                        >
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${label}`}
                            className="size-9 text-lg hover:bg-teal-50 disabled:opacity-50 dark:hover:bg-teal-950"
                            onClick={() => adjustQuantity(item, { delta: -1 })}
                          >
                            −
                          </button>
                          <CartQuantityInput
                            quantity={item.quantity}
                            label={label}
                            unit={product.unit}
                            onSave={(quantity) =>
                              adjustQuantity(item, { quantity })
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${label}`}
                            className="size-9 text-lg hover:bg-teal-50 disabled:opacity-50 dark:hover:bg-teal-950"
                            disabled={
                              item.quantity >=
                              Math.min(99, product.stockQuantity)
                            }
                            onClick={() => adjustQuantity(item, { delta: 1 })}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <p aria-live="polite" className="font-semibold">
                  Tạm tính ({selectedLines.length} mục) {currency.format(total)}
                </p>
                <button
                  type="button"
                  className={primary}
                  disabled={!selectedLines.length || insufficientSelection}
                  onClick={() => {
                    setCheckoutError("");
                    navigate(checkoutUrl);
                  }}
                >
                  Đặt hàng
                </button>
              </div>
            </fieldset>
          )}
          {inCheckout &&
            !cartLoading &&
            !cartError &&
            !selectedLines.length && (
              <p className="text-sm text-slate-500">
                Hãy quay lại giỏ hàng để chọn sản phẩm cần đặt.
              </p>
            )}
          {inCheckout && selectedLines.length > 0 && (
            <form ref={formRef} onSubmit={checkout}>
              <fieldset
                disabled={
                  saving ||
                  cartSaving ||
                  cartLoading ||
                  Boolean(cartError)
                }
                className="space-y-4"
              >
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
                  onChange={(value) => {
                    setAddress(value);
                    setQuote(null);
                    setQuoteError(null);
                    setCheckoutError("");
                  }}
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
        </section>
      )}
      {!productId && view === "orders" && (
        <section id="orders" className="mx-auto max-w-4xl space-y-5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Đơn của tôi</h1>
          {confirmed && (
            <p role="status" className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-100">
              Đã đặt đơn {confirmed.code} thành công.
            </p>
          )}
          {ordersError ? (
            <p role="alert">{ordersError}</p>
          ) : ordersLoading ? (
            <p role="status">Đang tải đơn hàng…</p>
          ) : (
            !orders.length && (
              <p className="text-sm text-slate-500">Bạn chưa có đơn hàng.</p>
            )
          )}
          <div className="grid gap-5">
            {orders.map((order) => (
              <OrderSummary key={order.id} order={order} products={catalog?.products}
                onChange={(updated) => setOrders((current) => current.map((entry) =>
                  entry.id === updated.id ? { ...updated, closedAt: updated.closedAt ?? entry.closedAt } : entry))} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
