import type { ReactNode } from "react";
import { card } from "./shopPresentation";

export interface PurchasePanelState {
  insufficientSelection: boolean;
  cartLoading: boolean;
  cartError: string;
  checkoutError: string;
  disabled: boolean;
}

interface Props extends Omit<PurchasePanelState, "cartError" | "disabled"> {
  title: string;
  backLink?: ReactNode;
  emptyMessage?: string;
  children: ReactNode;
}

export function PurchasePanel({
  title, insufficientSelection, cartLoading, checkoutError, backLink, emptyMessage, children,
}: Props) {
  return (
    <section id="cart" className={`${card} mx-auto max-w-2xl p-5 sm:p-7`}>
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      {insufficientSelection && (
        <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">
          Tổng số lượng đã chọn của một sản phẩm vượt tồn kho. Hãy giảm số lượng hoặc bỏ chọn bớt.
        </p>
      )}
      {backLink}
      {cartLoading && (
        <p role="status" className="text-sm text-slate-500">Đang tải giỏ hàng…</p>
      )}
      {checkoutError && (
        <p role="alert" className="my-3 text-sm text-rose-700 dark:text-rose-300">{checkoutError}</p>
      )}
      {!cartLoading && emptyMessage && (
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      )}
      {children}
    </section>
  );
}
