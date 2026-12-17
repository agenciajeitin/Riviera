import type { Metadata } from "next";
import { StandaloneSubpageLayout } from "@/components/StandaloneSubpageLayout";
import { BookingFormContent } from "@/components/modals/BookingModal";

export const metadata: Metadata = {
  title: "Book an Appointment — Kalm Moments",
  description: "Please fill in this form to book an appointment online at Kalm Moments.",
};

export default function BookingPage() {
  return (
    <StandaloneSubpageLayout title="Booking Form" showBookLink={false}>
      <BookingFormContent standalone={true} />
    </StandaloneSubpageLayout>
  );
}
