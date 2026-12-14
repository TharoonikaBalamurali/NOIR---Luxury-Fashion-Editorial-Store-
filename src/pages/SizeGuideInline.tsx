import { useState } from "react";
import { SIZE_CHART, SIZE_FIELDS } from "../data/content";

export function SizeGuideInline() {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const fmt = (cm: number) => (unit === "cm" ? String(cm) : (cm / 2.54).toFixed(1));
  return (
    <div className="mt-14">
      <div className="mb-6 flex justify-end">
        <div className="flex border border-ink/20 text-xs" role="group" aria-label="Units">
          {(["cm", "in"] as const).map((u) => (
            <button key={u} onClick={() => setUnit(u)} aria-pressed={unit === u} className={`px-4 py-2 ${unit === u ? "bg-ink text-ivory" : ""}`}>{u === "cm" ? "Centimetres" : "Inches"}</button>
          ))}
        </div>
      </div>
      {(["women", "men"] as const).map((d) => (
        <div key={d} className="mb-12 overflow-x-auto">
          <h2 className="display mb-4 text-3xl">{d === "men" ? "Men" : "Women"}</h2>
          <table className="w-full min-w-[520px] text-left text-[13px] tabular-nums">
            <thead><tr className="border-b border-ink"><th className="label py-3">Size</th>{SIZE_FIELDS.map((f) => <th key={f} className="label-sm py-3 font-medium">{f}</th>)}</tr></thead>
            <tbody>
              {Object.entries(SIZE_CHART[d]).map(([s, v]) => (
                <tr key={s} className="border-b border-ink/10"><th scope="row" className="py-3 font-medium">{s}</th>{(v as readonly number[]).map((x, i) => <td key={i} className="py-3">{fmt(x)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
