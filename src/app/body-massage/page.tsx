import type { Metadata } from "next";
import { StandaloneProgramClient } from "@/components/StandaloneProgramClient";

export const metadata: Metadata = {
  title: "Body Massage — Kalm Moments",
  description:
    "Relax and recharge with our body massage. Let the calming touch and gentle oils melt away stress, ease tension, and bring peace to your body and mind.",
};

export default function BodyMassagePage() {
  return <StandaloneProgramClient programKey="body" />;
}
