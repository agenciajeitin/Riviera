import React from "react";
import "flatpickr/dist/flatpickr.min.css";
import "@/styles/reference/kalm.css";
import "@/styles/reference/animations.css";
import { KalmHomeClient } from "@/components/reference/KalmHomeClient";

export const metadata = {
  title: "Site de referência — Kalm Moments",
  description:
    "Réplica do site de referência (Kalm Moments), preservada enquanto o novo index é montado do zero.",
};

export default function ReferencePage() {
  return <KalmHomeClient />;
}
