import type { Metadata } from "next";
import { StandaloneSubpageLayout } from "@/components/StandaloneSubpageLayout";
import { PrivacyPolicyContent } from "@/components/modals/LegalModals";

export const metadata: Metadata = {
  title: "Privacy Policy — Kalm Moments",
  description: "Privacy Policy for Kalm Moments Sleep Salon and Massage.",
};

export default function PrivacyPolicyPage() {
  return (
    <StandaloneSubpageLayout title="Privacy Policy">
      <div className="mx-auto max-w-4xl">
        <PrivacyPolicyContent />
      </div>
    </StandaloneSubpageLayout>
  );
}
