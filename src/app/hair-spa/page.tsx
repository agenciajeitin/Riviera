import type { Metadata } from "next";
import { StandaloneProgramClient } from "@/components/StandaloneProgramClient";

export const metadata: Metadata = {
  title: "Hair SPA — Kalm Moments",
  description:
    "Indulge in a journey of rejuvenation. Our hair spa program revitalizes every strand, leaving your locks nourished, silky, and smooth.",
};

export default function HairSpaPage() {
  return <StandaloneProgramClient programKey="head" />;
}
