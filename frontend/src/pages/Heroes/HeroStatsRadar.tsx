import React from "react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";

export type StatRadarProps = {
  stats: Record<string, number>;
  width?: number;
  height?: number;
};

export default function HeroStatsRadar({ stats, width = 220, height = 180 }: StatRadarProps) {
  const data = Object.entries(stats).map(([key, value]) => ({
    stat: key,
    value,
  }));

  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="stat" style={{ fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, Math.max(...data.map(d => d.value), 1)]} />
          <Radar name="Stats" dataKey="value" stroke="#c4a35a" fill="#c4a35a" fillOpacity={0.5} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
