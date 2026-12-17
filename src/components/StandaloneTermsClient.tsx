"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { StandaloneSubpageLayout } from "./StandaloneSubpageLayout";
import { TermsConditionsContent } from "./modals/LegalModals";

export function StandaloneTermsClient() {
  const router = useRouter();
  return (
    <StandaloneSubpageLayout title="Terms & Conditions">
      <div className="mx-auto max-w-4xl">
        <TermsConditionsContent onSwitchToPrivacy={() => router.push("/privacy-policy")} />
      </div>
    </StandaloneSubpageLayout>
  );
}
