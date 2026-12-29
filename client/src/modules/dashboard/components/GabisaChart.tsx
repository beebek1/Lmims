
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import Card from './Card';
import type { GabisaStats } from '../dashboard.types';

const color = (i: number) =>
  `var(--color-slice-${(i % 8) + 1})`;

interface GabisaChartProps {
  gabisa: GabisaStats[];
  totalMembers: number;
}

function GabisaChart({ gabisa, totalMembers }: GabisaChartProps) {
  const chartData = gabisa
    .map((g) => ({
      ...g,
      memberCount: Number(g.memberCount),
    }))
    .filter((g) => g.memberCount > 0);

  return (
    <Card
      title="Members by Gabisa"
      subtitle={`All ${gabisa.length} Gabisa · ${totalMembers.toLocaleString()} members`}
    >
      <div className="flex flex-row items-center gap-5">
        <div className="relative h-56 w-56 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="memberCount"
                nameKey="name"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="var(--color-surface)"
                strokeWidth={2}
              >
                {chartData.map((g, i) => (
                  <Cell key={g.id} fill={color(i)} />
                ))}
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  `${value} members`,
                  name,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold">{totalMembers}</span>
            <span className="text-xs text-muted">members</span>
          </div>
        </div>

        <ul className="w-full space-y-2 text-sm">
          {gabisa.map((g, i) => {
            const count = Number(g.memberCount);
            const percentage =
              totalMembers > 0
                ? (count / totalMembers) * 100
                : 0;

            return (
              <li key={g.id} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: color(i) }}
                />
                <span className="flex-1">{g.name}</span>
                <span className="font-semibold tabular-nums">
                  {count}
                </span>
                <span className="w-12 text-right text-xs tabular-nums text-muted">
                  {percentage.toFixed(1)}%
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}

export default GabisaChart;
