import { useState } from "react";
import { getMasterVolume, setMasterVolume, getSfxMuted, toggleSfxMute } from "../pages/Game/useSound";

export default function SfxMuteButton() {
  const [isMuted, setIsMuted] = useState(getSfxMuted());
  const [volume, setVolume] = useState(getMasterVolume());
  const [showSlider, setShowSlider] = useState(false);

  const handleToggle = () => {
    const newMuted = toggleSfxMute();
    setIsMuted(newMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setMasterVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      toggleSfxMute();
      setIsMuted(false);
    }
  };

  const SfxIcon = () => {
    if (isMuted || volume === 0) {
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
          <path d="M4 20L10 14"/>
          <path d="M14 10L20 4"/>
          <path d="M18 2L22 6"/>
          <path d="M2 18L6 22"/>
          <line x1="1" y1="1" x2="23" y2="23" strokeOpacity="0.6"/>
        </svg>
      );
    }
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
        <path d="M4 20L10 14"/>
        <path d="M14 10L20 4"/>
        <path d="M18 2L22 6"/>
        <path d="M2 18L6 22"/>
        <circle cx="12" cy="12" r="2" fill="white" fillOpacity="0.4"/>
      </svg>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "40px",
        left: "15px",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: "8px",
      }}
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <button
        onClick={handleToggle}
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          opacity: showSlider ? 1 : 0.5,
          padding: "5px",
          transition: "opacity 0.2s",
          display: "flex",
          alignItems: "center",
        }}
        title={isMuted ? "Activer les effets sonores" : "Couper les effets sonores"}
      >
        <SfxIcon />
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={volume}
        onChange={handleVolumeChange}
        style={{
          width: showSlider ? "60px" : "0px",
          opacity: showSlider ? 0.7 : 0,
          transition: "width 0.2s ease, opacity 0.2s ease",
          height: "2px",
          cursor: "pointer",
          accentColor: "white",
        }}
      />
    </div>
  );
}
