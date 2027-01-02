import type { Lang } from "@/lib/i18n";
import type { EntityRadarAxis } from "@/lib/productEntities";

export function EntityComparisonRadar({
  axes,
  lang,
  entityLabel,
}: {
  axes: EntityRadarAxis[];
  lang: Lang;
  entityLabel: string;
}) {
  const cx = 160;
  const cy = 148;
  const maxR = 94;
  const count = axes.length;

  function pointAt(i: number, pct: number): [number, number] {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const rad = (Math.min(100, Math.max(0, pct)) / 100) * maxR;
    return [cx + rad * Math.cos(angle), cy + rad * Math.sin(angle)];
  }

  function poly(scores: number[]): string {
    return scores
      .map((s, i) => {
        const [x, y] = pointAt(i, s);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  const rings = [25, 50, 75, 100];
  const entityPoly = poly(axes.map((a) => a.score));
  const benchPoly = poly(axes.map((a) => a.benchmarkScore));
  const avgScore = Math.round(
    axes.reduce((acc, a) => acc + a.score, 0) / Math.max(1, axes.length)
  );
  const avgBench = Math.round(
    axes.reduce((acc, a) => acc + a.benchmarkScore, 0) / Math.max(1, axes.length)
  );

  return (
    <div className="ap-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--ap-ink)]">
            {lang === "zh"
              ? "五维基准对比雷达"
              : lang === "ko"
              ? "5축 벤치마크 비교 레이더"
              : lang === "hi"
              ? "5-आयामी बेंचमार्क तुलना रडार"
              : "5-Axis Benchmark Comparison Radar"}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--ap-ink-muted)]">
            {lang === "zh"
              ? `${entityLabel}（实线）对比全市场同类中位基准（虚线）`
              : lang === "ko"
              ? `${entityLabel}(실선) vs 시장 평균 벤치마크(점선)`
              : lang === "hi"
              ? `${entityLabel} (ठोस रेखा) बनाम बाज़ार औसत बेंचमार्क (डैश्ड)`
              : `${entityLabel} (solid) vs peer market median benchmark (dashed)`}
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono-num text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[var(--ap-emerald)]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--ap-emerald)]" />
            {avgScore}/100
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--ap-ink-subtle)]">
            <span className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-[var(--ap-ink-subtle)]" />
            {lang === "zh" ? "基准" : "Bench"} {avgBench}
          </span>
        </div>
      </div>

      <div className="mt-4 grid items-center gap-5 md:grid-cols-12">
        <div className="flex justify-center md:col-span-6">
          <svg
            viewBox="0 0 320 292"
            className="h-auto w-full max-w-[300px]"
            role="img"
            aria-label={`${entityLabel} 5-axis radar`}
          >
            {rings.map((pct) => (
              <polygon
                key={pct}
                points={poly(axes.map(() => pct))}
                fill="none"
                stroke="#e4e2da"
                strokeWidth="1"
              />
            ))}
            {axes.map((_, i) => {
              const [x, y] = pointAt(i, 100);
              return (
                <line
                  key={i}
                  x1={cx}
                  y1={cy}
                  x2={x.toFixed(1)}
                  y2={y.toFixed(1)}
                  stroke="#e4e2da"
                  strokeWidth="1"
                />
              );
            })}

            {/* Benchmark dashed polygon */}
            <polygon
              points={benchPoly}
              fill="rgba(100,116,139,0.08)"
              stroke="#64748b"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />

            {/* Entity solid emerald polygon */}
            <polygon
              points={entityPoly}
              fill="rgba(4,120,87,0.16)"
              stroke="#047857"
              strokeWidth="2.2"
            />

            {axes.map((a, i) => {
              const [px, py] = pointAt(i, a.score);
              const [lx, ly] = pointAt(i, 121);
              const anchor =
                Math.abs(lx - cx) < 12 ? "middle" : lx > cx ? "start" : "end";
              return (
                <g key={a.label.en}>
                  <circle cx={px.toFixed(1)} cy={py.toFixed(1)} r="3.5" fill="#047857" />
                  <text
                    x={lx.toFixed(1)}
                    y={(ly + 3).toFixed(1)}
                    textAnchor={anchor}
                    className="fill-[#334155] text-[10px] font-semibold"
                  >
                    {a.label[lang]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-3 md:col-span-6">
          {axes.map((a) => {
            const diff = a.score - a.benchmarkScore;
            return (
              <div key={a.label.en} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--ap-ink)]">
                    {a.label[lang]}
                  </span>
                  <span className="font-mono-num">
                    <strong className="text-[var(--ap-ink)]">{a.score}</strong>
                    <span className="text-[var(--ap-ink-subtle)]">
                      {" "}
                      / {a.benchmarkScore} (
                      <span
                        className={
                          diff >= 0
                            ? "text-[var(--ap-emerald)]"
                            : "text-[var(--ap-danger)]"
                        }
                      >
                        {diff >= 0 ? `+${diff}` : diff}
                      </span>
                      )
                    </span>
                  </span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--ap-surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--ap-emerald)]"
                    style={{ width: `${Math.min(100, Math.max(4, a.score))}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[var(--ap-ink)]/60"
                    style={{ left: `${Math.min(99, Math.max(1, a.benchmarkScore))}%` }}
                    title={`Benchmark ${a.benchmarkScore}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
