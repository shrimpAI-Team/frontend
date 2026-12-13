import { useEffect, useId, useState } from "react";
import { shopApi, type AddressSuggestion } from "../../api/shop.api";
import { apiError } from "../../lib/api";
import { DeliveryAddressSelectors } from "./DeliveryAddressSelectors";

const embedKey = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY?.trim();

interface Props {
  address: string;
  searchEnabled: boolean;
  verifiedPlaceId?: string;
  onChange: (address: string) => void;
}

export function DeliveryAddressField({
  address,
  searchEnabled,
  verifiedPlaceId,
  onChange,
}: Props) {
  const inputId = useId();
  const [mode, setMode] = useState(address ? "manual" : "current");
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<AddressSuggestion>();
  const [lookup, setLookup] = useState<{
    query: string;
    suggestions: AddressSuggestion[];
    error?: string;
  }>();

  const query = address.trim();
  const selectedPlaceId =
    selected?.address === address ? selected.placeId : undefined;
  const placeId = verifiedPlaceId ?? selectedPlaceId;
  const canSuggest = mode === "manual" && searchEnabled && editing && !placeId && query.length >= 5;
  const results = canSuggest && lookup?.query === query ? lookup : undefined;

  useEffect(() => {
    if (!canSuggest) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const suggestions = await shopApi.addressSuggestions(
          query,
          controller.signal,
        );
        if (!controller.signal.aborted) setLookup({ query, suggestions });
      } catch (error) {
        if (!controller.signal.aborted) {
          setLookup({
            query,
            suggestions: [],
            error: apiError(error, "Chưa lấy được gợi ý địa chỉ."),
          });
        }
      }
    }, 450);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [canSuggest, query]);

  const mapUrl = embedKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({
        key: embedKey,
        q: placeId ? `place_id:${placeId}` : "Việt Nam",
        language: "vi",
        region: "VN",
        zoom: placeId ? "17" : "5",
      })}`
    : undefined;
  const mapsLink = query.length >= 8
    ? `https://www.google.com/maps/search/?${new URLSearchParams({
        api: "1",
        query,
        ...(placeId ? { query_place_id: placeId } : {}),
      })}`
    : undefined;

  return (
    <div className="space-y-3 text-sm">
      <label className="block">
        Cách nhập địa chỉ
        <select
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          value={mode}
          onChange={(event) => {
            setMode(event.target.value);
            setEditing(false);
            setSelected(undefined);
            setLookup(undefined);
            onChange("");
          }}
        >
          <option value="current">Địa chỉ hiện hành</option>
          <option value="legacy">Địa chỉ cũ (có quận / huyện)</option>
          <option value="manual">Nhập địa chỉ đầy đủ</option>
        </select>
      </label>
      {mode !== "manual" ? (
        <DeliveryAddressSelectors key={mode} legacy={mode === "legacy"} onChange={onChange} />
      ) : (
      <div
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setEditing(false);
        }}
      >
        <label className="block" htmlFor={inputId}>
          Địa chỉ nhận hàng
        </label>
        <textarea
          id={inputId}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
          name="address"
          autoComplete="shipping street-address"
          required
          minLength={8}
          maxLength={300}
          value={address}
          onFocus={() => setEditing(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setEditing(false);
          }}
          onChange={(event) => {
            setSelected(undefined);
            setLookup(undefined);
            setEditing(true);
            onChange(event.target.value);
          }}
          placeholder="Số nhà, tên đường, phường/xã, tỉnh/thành phố"
          rows={2}
        />
        {canSuggest && (
          <div className="mt-1 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            {results?.suggestions.length ? (
              <ul
                className="divide-y divide-slate-100 dark:divide-slate-800"
                aria-label="Gợi ý địa chỉ"
              >
                {results.suggestions.map((item) => (
                  <li key={item.placeId}>
                    <button
                      type="button"
                      className="w-full px-3 py-2 text-left hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-600 dark:hover:bg-teal-950"
                      onClick={() => {
                        setSelected(item);
                        setEditing(false);
                        onChange(item.address);
                      }}
                    >
                      {item.address}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p
                className="px-3 py-2 text-slate-600 dark:text-slate-300"
                role="status"
              >
                {results?.error ??
                  (results
                    ? "Chưa có gợi ý phù hợp. Bạn có thể nhập địa chỉ đầy đủ."
                    : "Đang tìm địa chỉ…")}
              </p>
            )}
            <p className="px-3 pb-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
              Google Maps
            </p>
          </div>
        )}
      </div>
      )}
      {mapUrl && (
        <iframe
          title={placeId ? "Vị trí giao hàng trên bản đồ" : "Bản đồ Việt Nam"}
          src={mapUrl}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-62 w-full rounded-xl border border-slate-200 bg-slate-100 sm:h-72 dark:border-slate-700 dark:bg-slate-800"
        />
      )}
      {mapsLink && (
        <a
          href={mapsLink}
          target="_blank"
          rel="noreferrer"
          className="inline-block font-medium text-teal-800 underline dark:text-teal-200"
        >
          Mở vị trí trên Google Maps
        </a>
      )}
    </div>
  );
}
