import type { Metadata } from "next";
import { StandaloneTermsClient } from "@/components/StandaloneTermsClient";

export const metadata: Metadata = {
  title: "Terms & Conditions — Kalm Moments",
  description: "Terms & Conditions for Kalm Moments Sleep Salon and Massage.",
};

export default function TermsPage() {
  return <StandaloneTermsClient />;
}
