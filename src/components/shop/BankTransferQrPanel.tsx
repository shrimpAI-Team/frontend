import { useEffect, useState } from "react";
import {
  shopApi,
  type BankTransferQr,
  type ShopOrder,
} from "../../api/shop.api";
import { currency, shopNavButton } from "./shopPresentation";

export function BankTransferQrPanel({ order }: { order: ShopOrder }) {
  const [qr, setQr] = useState<BankTransferQr | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<"number" | "amount" | "code" | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    shopApi
      .bankTransferQr(order.id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setQr(data);
      })
      .catch(() => {
        // Fall back gracefully to displaying plain bank account info from the order.
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [order.id]);

  async function copyValue(
    key: "number" | "amount" | "code",
    value: string,
  ) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1500);
    } catch {
      // Clipboard may be blocked on insecure origins.
    }
  }

  const bank = qr?.bank ?? order.bankAccount?.bank ?? "";
  const number = qr?.number ?? order.bankAccount?.number ?? "";
  const holder = qr?.holder ?? order.bankAccount?.holder ?? "";
  const transferContent = qr?.transferContent ?? order.code;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/80">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {loading ? (
          <div className="flex size-44 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500 dark:border-slate-600 dark:bg-slate-900">
            Đang tạo mã VietQR…
          </div>
        ) : qr?.qrDataUrl ? (
          <div className="flex shrink-0 flex-col items-center rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-700">
            <img
              src={qr.qrDataUrl}
              alt={`Mã VietQR chuyển khoản đơn hàng ${order.code}`}
              className="size-40 rounded-lg"
            />
            <span className="mt-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
              VietQR · NAPAS 247
            </span>
          </div>
        ) : null}

        <div className="min-w-0 flex-1 space-y-2.5">
          <dl className="space-y-1.5 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                Ngân hàng
              </dt>
              <dd className="font-medium text-slate-900 dark:text-white">
                {bank}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                Số tài khoản
              </dt>
              <dd className="flex items-center gap-2 font-mono font-semibold text-slate-900 dark:text-white">
                <span>{number}</span>
                {number && (
                  <button
                    type="button"
                    className={`${shopNavButton} px-2 py-0.5 text-xs`}
                    onClick={() => void copyValue("number", number)}
                  >
                    {copiedKey === "number" ? "Đã chép" : "Sao chép"}
                  </button>
                )}
              </dd>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                Chủ tài khoản
              </dt>
              <dd className="font-medium text-slate-900 dark:text-white">
                {holder}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                Số tiền
              </dt>
              <dd className="flex items-center gap-2 font-bold text-teal-800 dark:text-teal-300">
                <span>{currency.format(order.total)}</span>
                <button
                  type="button"
                  className={`${shopNavButton} px-2 py-0.5 text-xs`}
                  onClick={() => void copyValue("amount", String(order.total))}
                >
                  {copiedKey === "amount" ? "Đã chép" : "Sao chép"}
                </button>
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                Nội dung CK
              </dt>
              <dd className="flex items-center gap-2 font-mono font-semibold text-slate-900 dark:text-white">
                <span>{transferContent}</span>
                <button
                  type="button"
                  className={`${shopNavButton} px-2 py-0.5 text-xs`}
                  onClick={() => void copyValue("code", transferContent)}
                >
                  {copiedKey === "code" ? "Đã chép" : "Sao chép"}
                </button>
              </dd>
            </div>
          </dl>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            {qr?.qrDataUrl
              ? "Mở app ngân hàng và quét mã VietQR để tự động điền đúng số tiền & nội dung. Cửa hàng sẽ đối soát và xác nhận đơn hàng sau khi nhận được tiền."
              : "Vui lòng chuyển khoản đúng số tiền & nội dung mã đơn hàng. Cửa hàng sẽ đối soát và xác nhận đơn hàng sau khi nhận được tiền."}
          </p>
        </div>
      </div>
    </div>
  );
}
