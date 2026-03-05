
import React from "react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import "./HeroStatsRadar.css";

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
    <div
      className="hero-stats-radar-container min-w-[120px] min-h-[120px] w-[220px] h-[180px]"
      style={{ width, height }}
    >
      <ResponsiveContainer width="100%" aspect={1.2}>
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="stat" tick={{ fontSize: 12 }} />
          {/* PolarRadiusAxis removed to hide segments and numbers */}
          <Radar name="Stats" dataKey="value" stroke="#ffffff" fill="#ffffff" fillOpacity={1} activeDot={false} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
