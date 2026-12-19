interface TooltipPayload {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string | number;
  unit?: string;
  labelPrefix?: string;
  valueFormatter?: (value: number, name?: string) => string;
}

export function ChartTooltip({ active, payload, label, unit, labelPrefix, valueFormatter }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[132px] rounded-xl border border-white/10 bg-ink-800/95 px-3 py-2.5 shadow-panel backdrop-blur-xl">
      {label !== undefined && (
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          {labelPrefix} {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, index) => {
          const numeric = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          return (
            <div key={`${entry.dataKey}-${index}`} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: entry.color ?? '#b6ff3b' }} />
                {entry.name}
              </span>
              <span className="font-semibold text-white">
                {valueFormatter
                  ? valueFormatter(numeric, entry.name)
                  : `${numeric.toLocaleString('en-US')}${unit ? ` ${unit}` : ''}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
