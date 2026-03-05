import React from "react";
import { JoinTypeScreen } from "./PhaseScreens";

export default function MultiplayerScreen(props: any) {
  // Passe toutes les props à JoinTypeScreen
  return <JoinTypeScreen {...props} />;
}
