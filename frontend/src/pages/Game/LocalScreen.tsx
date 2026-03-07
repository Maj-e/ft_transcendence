import React from "react";
import { ModeSelectScreen } from "./PhaseScreens";

export default function LocalScreen(props: any) {
  // Passe toutes les props à ModeSelectScreen
  return <ModeSelectScreen {...props} />;
}
