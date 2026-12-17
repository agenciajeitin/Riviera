"use client";

import React, { useState } from "react";
import { SERVICE_PROGRAMS, ServiceProgramKey } from "@/data/kalmData";
import { ServiceProgramContent } from "./modals/ServiceProgramModal";
import { BookingModal } from "./modals/BookingModal";
import { StandaloneSubpageLayout } from "./StandaloneSubpageLayout";

export function StandaloneProgramClient({ programKey }: { programKey: ServiceProgramKey }) {
  const program = SERVICE_PROGRAMS[programKey];
  const [bookingOpen, setBookingOpen] = useState(false);
  const [treatment, setTreatment] = useState("");

  return (
    <StandaloneSubpageLayout title={program.heading}>
      <ServiceProgramContent
        program={program}
        isActive={true}
        standalone={true}
        onBookNow={(defaultTreatment) => {
          setTreatment(defaultTreatment || "");
          setBookingOpen(true);
        }}
      />
      <BookingModal
        isOpen={bookingOpen}
        defaultTreatment={treatment}
        onClose={() => setBookingOpen(false)}
      />
    </StandaloneSubpageLayout>
  );
}
