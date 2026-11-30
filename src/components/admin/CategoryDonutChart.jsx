import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { FiPieChart } from "react-icons/fi";
import { useCurrency } from "../../hooks/useCurrency";

const DONUT_COLORS = ["#E53E3E", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

const CategoryTooltip = ({ active, payload, formatPrice }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl border border-gray-700/60 bg-gray-900/95 p-3 text-xs text-white shadow-xl backdrop-blur-md">
        <p className="font-bold text-gray-200 capitalize">{data.name}</p>
        <div className="mt-1 flex items-center justify-between gap-4">
          <span className="text-gray-400">Share:</span>
          <span className="font-bold text-emerald-400">{data.percent}%</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-gray-400">Sales Volume:</span>
          <span className="font-mono font-semibold text-gray-200">{formatPrice(data.value)}</span>
        </div>
      </div>
    );
  }
  return null;
};

export const CategoryDonutChart = ({ categoryBreakdown }) => {
  const { formatPrice } = useCurrency();

  const totalValue = categoryBreakdown.reduce((acc, curr) => acc + (curr.value || 0), 0);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#E53E3E]">
            <FiPieChart className="text-base" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Category Share</h2>
            <p className="text-xs text-gray-400">Department distribution</p>
          </div>
        </div>

        {/* Donut Chart with Center KPI */}
        <div className="relative mt-4 h-48 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<CategoryTooltip formatPrice={formatPrice} />} />
              <Pie
                data={categoryBreakdown}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={78}
                paddingAngle={4}
                cornerRadius={6}
              >
                {categoryBreakdown.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={DONUT_COLORS[index % DONUT_COLORS.length]}
                    stroke="none"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center Text inside Donut */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Total Sales
            </span>
            <span className="font-mono text-sm font-bold text-gray-900">
              {formatPrice(totalValue)}
            </span>
          </div>
        </div>

        {/* Category List Breakdown */}
        <div className="mt-4 space-y-2.5 max-h-48 overflow-y-auto pr-1">
          {categoryBreakdown.map((cat, idx) => {
            const color = DONUT_COLORS[idx % DONUT_COLORS.length];
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-semibold text-gray-800 capitalize truncate">
                      {cat.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-gray-500 text-[11px]">
                      {formatPrice(cat.value)}
                    </span>
                    <span
                      className="rounded-full px-1.5 py-0.2 text-[10px] font-bold"
                      style={{
                        backgroundColor: `${color}18`,
                        color: color,
                      }}
                    >
                      {cat.percent}%
                    </span>
                  </div>
                </div>

                {/* Mini Visual Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    style={{ width: `${cat.percent}%`, backgroundColor: color }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
        <span>{categoryBreakdown.length} Active Categories</span>
        <span>Relative demand share</span>
      </div>
    </div>
  );
};
