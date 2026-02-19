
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
    <div style={{ width, height }} className="hero-stats-radar-container">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="stat" style={{ fontSize: 12 }} />
          {/* PolarRadiusAxis removed to hide segments and numbers */}
          <Radar name="Stats" dataKey="value" stroke="#ffffff" fill="#ffffff" fillOpacity={1} activeDot={false} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
