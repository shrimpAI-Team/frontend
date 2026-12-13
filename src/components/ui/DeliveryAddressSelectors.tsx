import { useEffect, useId, useState } from "react";

interface Province {
  name: string;
  wards?: string[];
  districts?: { name: string; wards: string[] }[];
}

const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900";

function normalizeAddress(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

interface AddressDropdownProps {
  label: string;
  placeholder: string;
  options?: string[];
  value: string;
  onChange: (value: string) => void;
}

function AddressDropdown({ label, placeholder, options, value, onChange }: AddressDropdownProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(-1);
  const term = normalizeAddress(query);
  const matches = options?.filter((option) => normalizeAddress(option).includes(term)) ?? [];
  const activeId = open && matches[highlight] ? `${id}-option-${highlight}` : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function show() {
    if (open) return;
    setQuery("");
    setHighlight(-1);
    setOpen(true);
  }

  function select(option: string) {
    setOpen(false);
    if (option !== value) onChange(option);
  }

  return (
    <div className="relative min-w-0">
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" className="pointer-events-none absolute left-3 top-1/2 mt-0.5 size-4 -translate-y-1/2 text-slate-500">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" strokeLinecap="round" />
        </svg>
        <input
          id={id}
          className={`${field} pl-9`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          aria-activedescendant={activeId}
          autoComplete="off"
          required
          disabled={!options}
          placeholder={open ? "Gõ để tìm…" : placeholder}
          value={open ? query : value}
          onFocus={show}
          onClick={show}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            setOpen(true);
            setQuery(event.target.value);
            setHighlight(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (!open) {
                show();
                setHighlight(event.key === "ArrowDown" ? 0 : (options?.length ?? 0) - 1);
              } else if (matches.length) {
                const next = event.key === "ArrowDown"
                  ? Math.min(highlight + 1, matches.length - 1)
                  : highlight < 0 ? matches.length - 1 : Math.max(highlight - 1, 0);
                setHighlight(next);
              }
            } else if (open && event.key === "Enter") {
              event.preventDefault();
              const match = matches[highlight] ?? matches[0];
              if (match) select(match);
            } else if (open && event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
            }
          }}
        />
      </div>
      {open && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-slate-300 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="max-h-56 overflow-y-auto py-1">
            {matches.map((option, index) => (
              <li
                id={`${id}-option-${index}`}
                key={option}
                role="option"
                aria-selected={option === value}
                className={`cursor-pointer px-3 py-2 hover:bg-teal-50 dark:hover:bg-teal-950 ${index === highlight ? "bg-teal-50 dark:bg-teal-950" : ""} ${option === value ? "font-semibold" : ""}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(option)}
              >
                {option}
              </li>
            ))}
          </ul>
          {!matches.length && <p role="status" className="px-3 pb-2 text-slate-500">Không tìm thấy khu vực phù hợp.</p>}
        </div>
      )}
    </div>
  );
}

interface Props {
  legacy: boolean;
  onChange: (address: string) => void;
}

export function DeliveryAddressSelectors({ legacy, onChange }: Props) {
  const [provinces, setProvinces] = useState<Province[]>();
  const [failed, setFailed] = useState(false);
  const [parts, setParts] = useState({ province: "", district: "", ward: "", street: "" });

  useEffect(() => {
    let active = true;
    // Local snapshots from provinces.open-api.vn, v1 before and v2 after July 2025.
    const load = legacy
      ? import("../../data/vietnam-address-v1.json?raw")
      : import("../../data/vietnam-address-v2.json?raw");
    load.then(({ default: data }) => {
      if (active) setProvinces(JSON.parse(data));
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [legacy]);

  const province = provinces?.find(({ name }) => name === parts.province);
  const district = province?.districts?.find(({ name }) => name === parts.district);
  const wards = legacy ? district?.wards : province?.wards;
  const wardRequired = !legacy || !district || district.wards.length > 0;

  function update(next: typeof parts) {
    setParts(next);
    const street = next.street.trim();
    const nextDistrict = provinces?.find(({ name }) => name === next.province)
      ?.districts?.find(({ name }) => name === next.district);
    const hasWard = next.ward || (legacy && nextDistrict?.wards.length === 0);
    const complete = street && hasWard && next.province && (!legacy || next.district);
    onChange(complete ? [street, next.ward, next.district, next.province].filter(Boolean).join(", ") : "");
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <AddressDropdown
          label="Tỉnh / Thành phố"
          placeholder={provinces ? "Chọn tỉnh / thành phố" : "Đang tải danh sách…"}
          options={provinces?.map(({ name }) => name)}
          value={parts.province}
          onChange={(value) => update({ ...parts, province: value, district: "", ward: "" })}
        />
        {legacy && (
          <AddressDropdown
            label="Quận / Huyện"
            placeholder="Chọn quận / huyện"
            options={province?.districts?.map(({ name }) => name)}
            value={parts.district}
            onChange={(value) => update({ ...parts, district: value, ward: "" })}
          />
        )}
        {wardRequired && (
          <AddressDropdown
            label="Phường / Xã"
            placeholder="Chọn phường / xã"
            options={wards}
            value={parts.ward}
            onChange={(value) => update({ ...parts, ward: value })}
          />
        )}
      </div>
      {failed && <p role="alert">Chưa tải được danh sách. Bạn có thể chọn nhập địa chỉ đầy đủ.</p>}
      <label className="block">
        Số nhà, hẻm, tên đường
        <input className={field} autoComplete="shipping address-line1" required maxLength={180}
          value={parts.street} placeholder="Nhập số nhà, hẻm, tên đường hoặc thôn/ấp"
          onChange={(event) => update({ ...parts, street: event.target.value })} />
      </label>
    </div>
  );
}
