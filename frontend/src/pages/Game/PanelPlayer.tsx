import React from "react";
import { Player } from "./Player";

type Props = { player: Player | any };

export default function PanelPlayer({ player }: Props) {
  if (!player) return null;
  const name = player.name ?? "Jugador";
  const id = player.id ?? "-";
  const cls = player.class ?? "-";
  const ap = player.actionPoints ?? player.actionPoints ?? "-";
  const hp = (player.hp !== undefined && player.hp !== null) ? player.hp : null;
  const pos = `${player.cellX ?? "?"}, ${player.cellY ?? "?"}`;

  return (
    <div style={{ position: "absolute", top: 12, left: 12, background: "rgba(255,255,255,0.95)", padding: 10, borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.15)", zIndex: 20, minWidth: 160 }}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{name}</div>
      <div style={{ fontSize: 13, color: "#333", marginBottom: 4 }}>ID: {id} • Clase: {cls}</div>
      <div style={{ fontSize: 13, color: "#333" }}>Pos: {pos} • AP: {ap}{hp !== null ? ` • HP: ${hp}` : ""}</div>
    </div>
  );
}
