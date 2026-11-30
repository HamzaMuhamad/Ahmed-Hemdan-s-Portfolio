import React from "react";
import SelectedCutsHome from "./home/SelectedCuts";

/** Wrapper to keep existing import path working */
export function SelectedCuts(props: any) {
  // Props are forwarded
  return <SelectedCutsHome {...props} />;
}
