import { useState } from "react";
import { Link } from "react-router-dom";
import type { CartItem, ShrimpSize } from "../../api/shop.api";
import { PurchasePanel, type PurchasePanelState } from "./PurchasePanel";
import { conditionName, currency, primary, productImage, sizeNames, sku, type CartLine, type QuantityChange } from "./shopPresentation";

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

interface Props extends PurchasePanelState {
  lines: CartLine[];
  availableLines: CartLine[];
  allSelected: boolean;
  selectedItems: Set<string>;
  selectedCount: number;
  total: number;
  search: string;
  changeSelection: (selection: Set<string>) => void;
  changeSize: (item: CartItem, size: ShrimpSize) => void;
  adjustQuantity: (item: CartItem, change: QuantityChange) => Promise<void>;
  onCheckout: () => void;
}

export function CartPanel({
  lines, availableLines, allSelected, selectedItems, selectedCount, total, search,
  changeSelection, changeSize, adjustQuantity, onCheckout,
  cartLoading, cartError, checkoutError, insufficientSelection, disabled,
}: Props) {
  return (
    <PurchasePanel
      title="Giỏ hàng"
      insufficientSelection={insufficientSelection}
      cartLoading={cartLoading}
      checkoutError={checkoutError}
      emptyMessage={!cartError && !lines.length ? "Giỏ hàng đang trống." : undefined}
    >
      {lines.length > 0 && (
        <fieldset disabled={disabled} className="space-y-4">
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
              Tạm tính ({selectedCount} mục) {currency.format(total)}
            </p>
            <button
              type="button"
              className={primary}
              disabled={!selectedCount || insufficientSelection}
              onClick={onCheckout}
            >
              Đặt hàng
            </button>
          </div>
        </fieldset>
      )}
    </PurchasePanel>
  );
}
