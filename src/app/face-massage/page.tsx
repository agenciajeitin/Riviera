import type { Metadata } from "next";
import { StandaloneProgramClient } from "@/components/StandaloneProgramClient";

export const metadata: Metadata = {
  title: "Face Massage — Kalm Moments",
  description:
    "A refreshing treatment that enhances your natural glow. Combining soothing techniques that restore and elevate your complexion.",
};

export default function FaceMassagePage() {
  return <StandaloneProgramClient programKey="face" />;
}
