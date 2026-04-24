import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DiskChartProps {
  sequence: number[];
  diskSize: number;
}

export default function DiskChart({ sequence, diskSize }: DiskChartProps) {
  const data = sequence.map((value, index) => ({
    step: index,
    position: value,
  }));

  return (
    <Card className="w-full h-[400px]">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Head Movement Visualization</CardTitle>
      </CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis 
              type="number" 
              domain={[0, diskSize]} 
              orientation="top"
              label={{ value: 'Disk Track Position', position: 'insideTop', offset: -10 }}
            />
            <YAxis 
              type="number" 
              dataKey="step" 
              reversed 
              label={{ value: 'Request Order', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={(value: number) => [`Track: ${value}`, 'Position']}
              labelFormatter={(label) => `Step: ${label}`}
            />
            <Line
              type="monotone"
              dataKey="position"
              stroke="#2563eb"
              strokeWidth={2}
              dot={{ r: 4, fill: "#2563eb" }}
              activeDot={{ r: 6 }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
