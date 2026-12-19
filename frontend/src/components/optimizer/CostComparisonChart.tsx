
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type {
  OptimizationSummary,
} from "../../types/optimization.types";

import {
  formatCurrency,
} from "../../utils/formatters";

interface CostComparisonChartProps {
  result: OptimizationSummary;
}

export default function CostComparisonChart({
  result,
}: CostComparisonChartProps) {

  const data = [
    {
      name: "Monthly",
      current: result.originalMonthlyCost,
      optimized: result.optimizedMonthlyCost,
    },
    {
      name: "Annual",
      current: result.originalAnnualCost,
      optimized: result.optimizedAnnualCost,
    },
  ];

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      <h3 className="text-lg font-semibold text-slate-900">
        Cost comparison
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Compare current spending with estimated optimized costs.
      </p>

      <div className="mt-6 flex flex-wrap gap-4 text-xs text-slate-600">

        <div className="flex items-center gap-2">

          <span className="h-3 w-3 rounded-sm bg-slate-400" />

          Current cost

        </div>

        <div className="flex items-center gap-2">

          <span className="h-3 w-3 rounded-sm bg-teal-600" />

          Optimized cost

        </div>

      </div>

      <div className="mt-5 h-64 w-full">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={data}
            barGap={8}
            margin={{
              top: 10,
              right: 5,
              left: 5,
              bottom: 5,
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748b",
                fontSize: 12,
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              width={65}
              tick={{
                fill: "#64748b",
                fontSize: 11,
              }}
              tickFormatter={(value: number) =>
                `$${value.toLocaleString("en-US")}`
              }
            />

            <Tooltip
              formatter={(value) =>
                formatCurrency(Number(value))
              }
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
              }}
            />

            <Bar
              dataKey="current"
              name="Current cost"
              fill="#94a3b8"
              radius={[5, 5, 0, 0]}
              maxBarSize={45}
            />

            <Bar
              dataKey="optimized"
              name="Optimized cost"
              fill="#0d9488"
              radius={[5, 5, 0, 0]}
              maxBarSize={45}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <p className="mt-3 text-xs text-slate-500">

        Monthly: {formatCurrency(result.originalMonthlyCost)}
        {" to "}
        {formatCurrency(result.optimizedMonthlyCost)}.

        {" Annual: "}
        {formatCurrency(result.originalAnnualCost)}
        {" to "}
        {formatCurrency(result.optimizedAnnualCost)}.

      </p>

    </section>
  );
}
