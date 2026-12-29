import React from "react";
import { KalmHomeClient } from "@/components/reference/KalmHomeClient";

export const metadata = {
  title: "Site de referência — Kalm Moments",
  description:
    "Réplica do site de referência (Kalm Moments), preservada enquanto o novo index é montado do zero.",
};

export default function ReferencePage() {
  return <KalmHomeClient />;
}
