import type { PredictedCondition } from "@/types/prediction";

interface ConfidenceChartProps {
  conditions: PredictedCondition[];
}

export function ConfidenceChart({ conditions }: ConfidenceChartProps) {
  if (!conditions.length) {
    return null;
  }

  return (
    <div className="space-y-3" aria-label="Confidence score visualization">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>Relative Model Confidence (Non-Clinical)</span>
        <span>0% – 100%</span>
      </div>
      <div className="space-y-3">
        {conditions.map((item) => {
          const pct = Math.max(0, Math.min(100, item.confidence_percentage));
          const barColor =
            item.rank === 1
              ? "bg-emerald-600"
              : item.rank === 2
                ? "bg-emerald-500"
                : "bg-teal-400";

          return (
            <div key={item.condition} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">
                  #{item.rank} {item.condition}
                </span>
                <span className="tabular-nums font-semibold text-emerald-700">
                  {pct.toFixed(1)}%
                </span>
              </div>
              <div
                className="h-3 w-full overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-100"
                role="progressbar"
                aria-valuenow={Math.round(pct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.condition} confidence score ${pct.toFixed(1)} percent`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${Math.max(pct, 4)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
