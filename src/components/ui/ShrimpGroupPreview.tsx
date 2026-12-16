import { useRef, useState, type MouseEvent } from "react";
import type { ShrimpDetection, ShrimpGroupResult } from "../../api/shrimp.api";
import { useI18nStore } from "../../store/i18n.store";

const SPECIES_COLORS = ["#5eead4", "#fbbf24", "#c4b5fd", "#fda4af", "#93c5fd", "#bef264", "#f9a8d4", "#fdba74"];
const UNKNOWN_SPECIES = "unknown";
const SPECIES_OPTIONS = new Map([
  ["the_chan_trang", "Tôm thẻ chân trắng"],
  ["tom_su", "Tôm sú"],
  ["tom_cang_xanh", "Tôm càng xanh"],
  ["tom_dat", "Tôm đất"],
  ["tom_hum", "Tôm hùm"],
  ["tom_hum_dat", "Tôm hùm đất (Crawfish)"],
  ["tom_tit", "Tôm tít (Bề bề)"],
  ["tep_kieng", "Tép cảnh (Cherry Shrimp)"],
]);

type ReviewBox = ShrimpDetection & { id: number };
type Point = { x: number; y: number };

const actionClass = "rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800";

export function ShrimpGroupPreview({ image, result, readOnly = false }: {
  image: string;
  result: ShrimpGroupResult;
  readOnly?: boolean;
}) {
  const { t } = useI18nStore();
  const [boxes, setBoxes] = useState<ReviewBox[]>(() => [
    ...result.detections,
    ...(result.unidentifiedBoxes ?? []).map((box) => ({ box, speciesId: UNKNOWN_SPECIES, species: "" })),
  ].map((box, index) => ({ ...box, id: index + 1 })));
  const [selectedSpecies, setSelectedSpecies] = useState(() => new Set([
    ...result.detections.map(({ speciesId }) => speciesId),
    UNKNOWN_SPECIES,
  ]));
  const [editing, setEditing] = useState(false);
  const [activeId, setActiveId] = useState<number>();
  const [adding, setAdding] = useState(false);
  const [newSpecies, setNewSpecies] = useState("");
  const [corner, setCorner] = useState<Point>();
  const [edited, setEdited] = useState(false);
  const nextId = useRef(boxes.length + 1);
  const options = new Map(SPECIES_OPTIONS);
  for (const detection of result.detections) options.set(detection.speciesId, detection.species);

  const counts = new Map<string, number>();
  for (const { speciesId } of boxes) counts.set(speciesId, (counts.get(speciesId) ?? 0) + 1);
  const colors = new Map([...options.keys()].map((id, index) => [id, SPECIES_COLORS[index % SPECIES_COLORS.length]]));
  colors.set(UNKNOWN_SPECIES, "#e2e8f0");
  const unknownLabel = t("groupUnknownSpecies");
  const locatedUnknownCount = counts.get(UNKNOWN_SPECIES) ?? 0;
  const unidentifiedCount = locatedUnknownCount + result.unidentifiedCount - (result.unidentifiedBoxes?.length ?? 0);
  const selected = boxes.filter(({ speciesId }) => selectedSpecies.has(speciesId));
  const visible = editing ? boxes : selected;
  const active = boxes.find(({ id }) => id === activeId) ?? boxes[0];

  function showSpecies(id: string) {
    setSelectedSpecies((current) => new Set([...current, id]));
  }

  function toggleSpecies(id: string) {
    setSelectedSpecies((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function relabelActive(id: string) {
    const name = id === UNKNOWN_SPECIES ? unknownLabel : options.get(id);
    if (!active || !name || id === active.speciesId) return;
    const previousSpecies = active.speciesId;
    setBoxes((current) => current.map((box) => box.id === active.id ? { ...box, speciesId: id, species: name } : box));
    if (selectedSpecies.has(previousSpecies)) showSpecies(id);
    setEdited(true);
  }

  function removeActive() {
    if (!active) return;
    setBoxes((current) => current.filter(({ id }) => id !== active.id));
    setActiveId(undefined);
    setEdited(true);
  }

  function cancelAdd() {
    setAdding(false);
    setNewSpecies("");
    setCorner(undefined);
  }

  function drawBox(event: MouseEvent<HTMLDivElement>) {
    if (!adding) return;
    const name = options.get(newSpecies);
    if (!name) return;
    const imageRect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - imageRect.left) / imageRect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - imageRect.top) / imageRect.height));
    if (!corner) {
      setCorner({ x, y });
      return;
    }
    if (Math.abs(x - corner.x) * imageRect.width < 4 || Math.abs(y - corner.y) * imageRect.height < 4) {
      setCorner({ x, y });
      return;
    }
    const box: ShrimpDetection["box"] = [Math.min(x, corner.x), Math.min(y, corner.y), Math.max(x, corner.x), Math.max(y, corner.y)];
    const id = nextId.current++;
    setBoxes((current) => [...current, { id, box, speciesId: newSpecies, species: name }]);
    setActiveId(id);
    showSpecies(newSpecies);
    setEdited(true);
    cancelAdd();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t(edited ? "groupReviewedCount" : "groupEstimatedCount")} · {t("groupLabeledCount")} {boxes.length - locatedUnknownCount}
          {unidentifiedCount > 0 && ` · ${t("groupUnidentifiedCount")} ${unidentifiedCount}`}
          {!editing && selected.length > 0 && ` · ${t("groupVisibleCount")} ${selected.length}`}
        </p>
        {!readOnly && <button type="button" className={actionClass} onClick={() => {
          cancelAdd();
          setEditing(!editing);
        }}>
          {t(editing ? "groupFinishReview" : "groupReviewBoxes")}
        </button>}
      </div>

      {counts.size > 0 && (
        <fieldset className="rounded-xl border border-slate-200 px-3 pb-3 dark:border-slate-700">
          <legend className="px-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t(editing ? "groupSpeciesCount" : "groupSpeciesLegend")}
          </legend>
          <div className="flex flex-wrap gap-2 pt-1">
            {[...counts].map(([id, count]) => (
              <label key={id} className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-2 text-xs font-semibold text-slate-800 has-[input]:cursor-pointer dark:bg-slate-800 dark:text-slate-100">
                {!editing && <input type="checkbox" checked={selectedSpecies.has(id)} onChange={() => toggleSpecies(id)} className="size-4 accent-teal-600" />}
                <span aria-hidden="true" className="size-2.5 rounded-sm ring-1 ring-slate-500" style={{ backgroundColor: colors.get(id) }} />
                {id === UNKNOWN_SPECIES ? unknownLabel : options.get(id)} · {count}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {editing && (
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          {adding ? (
            <>
              <label className="grid gap-1 text-xs text-slate-700 dark:text-slate-200">
                {t("groupBoxSpecies")}
                <select className={actionClass} value={newSpecies} onChange={(event) => setNewSpecies(event.target.value)}>
                  <option value="">{t("groupChooseSpecies")}</option>
                  {[...options].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <button type="button" className={actionClass} onClick={cancelAdd}>{t("groupCancelAdd")}</button>
              <p role="status" className="w-full text-xs text-slate-700 dark:text-slate-200">
                {t(corner ? "groupSecondCorner" : "groupFirstCorner")}
              </p>
            </>
          ) : (
            <>
              {active && (
                <>
                  <label className="grid gap-1 text-xs text-slate-700 dark:text-slate-200">
                    {t("groupBoxToReview")}
                    <select className={actionClass} value={active.id} onChange={(event) => setActiveId(Number(event.target.value))}>
                      {boxes.map(({ id, speciesId, species }) => <option key={id} value={id}>#{id} · {speciesId === UNKNOWN_SPECIES ? unknownLabel : species}</option>)}
                    </select>
                  </label>
                  <label className="grid gap-1 text-xs text-slate-700 dark:text-slate-200">
                    {t("groupBoxSpecies")}
                    <select className={actionClass} value={active.speciesId} onChange={(event) => relabelActive(event.target.value)}>
                      <option value={UNKNOWN_SPECIES}>{unknownLabel}</option>
                      {[...options].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                    </select>
                  </label>
                  <button type="button" className={actionClass} onClick={removeActive}>{t("groupRemoveBox")}</button>
                </>
              )}
              <button type="button" className={actionClass} onClick={() => setAdding(true)}>{t("groupAddBox")}</button>
            </>
          )}
        </div>
      )}

      <div className="flex justify-center rounded-2xl bg-slate-950">
        <div className={`relative max-w-full overflow-hidden rounded-lg ${adding ? "cursor-crosshair" : ""}`} onClick={adding ? drawBox : undefined}>
          <img src={image} alt={t("scanImageAlt")} className="block max-h-96 max-w-full" draggable={false} />
          <div className="pointer-events-none absolute inset-0" aria-hidden={!editing || adding}>
            {visible.map(({ id, box, speciesId, species }) => {
              const [left, top, right, bottom] = box;
              const color = colors.get(speciesId);
              const isUnknown = speciesId === UNKNOWN_SPECIES;
              const label = isUnknown ? unknownLabel : species;
              const isActive = editing && !adding && id === active?.id;
              return (
                <div
                  key={id}
                  className={`absolute border-2 ${isUnknown ? "border-dashed" : ""} ${isActive ? "z-10 ring-2 ring-white" : "shadow-[0_0_0_1px_#020617]"}`}
                  style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${(right - left) * 100}%`, height: `${(bottom - top) * 100}%`, borderColor: color }}
                >
                  {editing && !adding ? (
                    <button type="button" aria-pressed={isActive} aria-label={`#${id} · ${label}`} onClick={() => setActiveId(id)}
                      className="pointer-events-auto absolute left-0 top-0 min-h-5 rounded-br px-1.5 text-xs font-bold text-slate-950" style={{ backgroundColor: color }}>
                      #{id}
                    </button>
                  ) : (
                    <span className="absolute left-0 top-0 max-w-[max(100%,4rem)] truncate rounded-br px-1 text-[10px] font-bold leading-4 text-slate-950" style={{ backgroundColor: color }}>
                      {label}
                    </span>
                  )}
                </div>
              );
            })}
            {corner && <span className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-cyan-600" style={{ left: `${corner.x * 100}%`, top: `${corner.y * 100}%` }} />}
          </div>
        </div>
      </div>

      {!editing && selected.length === 0 && (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
          {t(counts.size ? "groupNoSelection" : "groupNoDetections")}
        </p>
      )}
    </div>
  );
}
