import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { audioManager } from "../lib/audioManager";
import backgroundMusic from "../assets/audio/background.mp3";
import gameMusic from "../assets/audio/game.mp3";

export default function MusicController() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/game") {
      audioManager.play(gameMusic);
    } else {
      audioManager.play(backgroundMusic);
    }
  }, [location.pathname]);

  return null;
}
