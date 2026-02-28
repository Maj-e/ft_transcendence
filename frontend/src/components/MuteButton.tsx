import { useState } from "react";
import { audioManager } from "../lib/audioManager";

export default function MuteButton() {
  const [isMuted, setIsMuted] = useState(audioManager.getMuted());
  const [volume, setVolume] = useState(audioManager.getVolume());
  const [showSlider, setShowSlider] = useState(false);

  const toggleMute = () => {
    const newMuted = audioManager.toggleMute();
    setIsMuted(newMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    audioManager.setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      audioManager.toggleMute();
      setIsMuted(false);
    }
  };

  const VolumeIcon = () => {
    if (isMuted || volume === 0) {
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
          <path d="M11 5L6 9H2v6h4l5 4V5z"/>
          <line x1="23" y1="9" x2="17" y2="15"/>
          <line x1="17" y1="9" x2="23" y2="15"/>
        </svg>
      );
    }
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
        <path d="M11 5L6 9H2v6h4l5 4V5z"/>
        {volume >= 0.5 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>}
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      </svg>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "15px",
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
        onClick={toggleMute}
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
        title={isMuted ? "Activer le son" : "Couper le son"}
      >
        <VolumeIcon />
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
