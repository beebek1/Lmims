
import {
  Area,
  AreaChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Card from './Card';
import type { AgeGroupStats } from '../dashboard.types';

const tick = {
  fill: 'var(--color-muted)',
  fontSize: 11,
};

interface AgeGroupChartProps {
  ageGroupStats: AgeGroupStats;
}

function AgeGroupChart({ ageGroupStats }: AgeGroupChartProps) {
  const ageGroups = [
    { group: 'Under 10', members: ageGroupStats.under10 },
    { group: '10–18', members: ageGroupStats['10to18'] },
    { group: '19–30', members: ageGroupStats['19to30'] },
    { group: '31–65', members: ageGroupStats['31to65'] },
    { group: 'Above 65', members: ageGroupStats.above65 },
  ];

  return (
    <Card
      title="Member Age Groups"
      subtitle="Number of members in each group"
    >
      <div className="h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={ageGroups}
            margin={{ top: 24, right: 24, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--color-line)"
            />

            <XAxis
              dataKey="group"
              padding={{ left: 12, right: 12 }}
              tick={tick}
              tickLine={false}
              axisLine={false}
              interval={0}
            />

            <YAxis
              tick={tick}
              tickLine={false}
              axisLine={false}
              width={32}
              allowDecimals={false}
            />

            <Tooltip
              cursor={{ stroke: 'var(--color-muted)' }}
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-line)',
                borderRadius: 8,
              }}
              labelStyle={{ color: 'var(--color-ink)' }}
              itemStyle={{ color: 'var(--color-muted)' }}
            />

            <Area
              type="monotone"
              dataKey="members"
              stroke="var(--color-primary)"
              strokeWidth={2}
              fill="var(--color-primary)"
              fillOpacity={0.15}
              dot={{
                r: 4,
                fill: 'var(--color-primary)',
                fillOpacity: 1,
              }}
            >
              <LabelList
                dataKey="members"
                position="top"
                offset={10}
                fill="var(--color-ink)"
                fontSize={12}
                stroke="var(--color-surface)"
                strokeWidth={4}
                paintOrder="stroke"
              />
            </Area>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default AgeGroupChart;
