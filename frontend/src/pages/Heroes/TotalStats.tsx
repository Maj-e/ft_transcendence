import React from "react";

type Stats = Record<string, number>;

export default function TotalStats({ stats }: { stats: Stats }) {
  return (
    <div className="w-full">
      <h4 className="text-white text-xl font-bold mb-3 tracking-wide">Stats</h4>
      <ul className="flex flex-col gap-2">
        {Object.entries(stats).map(([key, value]) => (
          <li key={key} className="flex justify-between items-center bg-gray-700/60 rounded-lg px-4 py-2">
            <span className="capitalize text-gray-200 font-medium">{key}</span>
            <span className="text-yellow-400 font-bold">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}