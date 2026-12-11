import React from 'react';

interface KpiCardProps {
  title: string;
  value: string;
  unavailable?: boolean;
  tone?: 'sage' | 'slate' | 'rose' | 'amber';
  metaLeftLabel?: string;
  metaLeftValue?: string;
  metaRightLabel?: string;
  metaRightValue?: string;
  valueClassName?: string;
}

const WASH_MAP: Record<NonNullable<KpiCardProps['tone']>, string> = {
  sage: 'kpi-wash-sage',
  slate: 'kpi-wash-slate',
  rose: 'kpi-wash-rose',
  amber: 'kpi-wash-amber',
};

const DOT_COLOR_MAP: Record<NonNullable<KpiCardProps['tone']>, string> = {
  sage: '#79A89B',
  slate: '#94A3B8',
  rose: '#B48882',
  amber: '#82B5A2',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unavailable = false,
  tone = 'sage',
  metaLeftLabel,
  metaLeftValue,
  metaRightLabel,
  metaRightValue,
  valueClassName = '',
}) => {
  const dotColor = DOT_COLOR_MAP[tone];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#E5E2D9] p-5 flex flex-col justify-between min-h-[152px] ${WASH_MAP[tone]}`}
    >
      {/* Subtle diagonal dot-matrix architectural watermark in top-right corner matching reference screens */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 w-9 h-9 opacity-55"
        viewBox="0 0 36 36"
        fill="none"
      >
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((col) =>
            col >= row ? (
              <circle
                key={`${row}-${col}`}
                cx={5 + col * 8}
                cy={5 + row * 8}
                r={1.7}
                fill={dotColor}
                fillOpacity={0.35 + (col - row) * 0.14}
              />
            ) : null
          )
        )}
      </svg>

      <div className="pr-10">
        <p className="font-editorial text-[15px] text-[#2A2C28] leading-snug">{title}</p>
      </div>

      <div className="mt-4 flex items-end justify-between gap-4 flex-wrap">
        <div
          className={`tabular-nums tracking-tight font-semibold leading-none ${
            unavailable
              ? 'text-[22px] text-[#1C1D1B]'
              : 'text-[26px] sm:text-[28px] text-[#1C1D1B]'
          } ${valueClassName}`}
        >
          {value}
        </div>

        {(metaLeftLabel || metaRightLabel) && (
          <div className="flex items-end gap-4 text-[11px] leading-tight shrink-0">
            {metaLeftLabel && (
              <div>
                <div className="text-[#84867E]">{metaLeftLabel}</div>
                <div className="font-medium text-[#2A2C28] mt-0.5 tabular-nums">{metaLeftValue}</div>
              </div>
            )}
            {metaRightLabel && (
              <div>
                <div className="text-[#84867E]">{metaRightLabel}</div>
                <div className="font-medium text-[#2A2C28] mt-0.5 tabular-nums">{metaRightValue}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
