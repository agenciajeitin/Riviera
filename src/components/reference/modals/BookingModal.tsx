"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  BOOKING_CONTACT_METHODS,
  BOOKING_TIME_SLOTS,
  BOOKING_TREATMENTS,
} from "@/data/reference/kalmData";
import { ModalCloseSvg } from "../icons/KalmBrandIcons";

interface BookingFormContentProps {
  defaultTreatment?: string;
  standalone?: boolean;
  onClose?: () => void;
}

export function BookingFormContent({
  defaultTreatment = "",
  standalone = false,
  onClose,
}: BookingFormContentProps) {
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const [fullName, setFullName] = useState("");
  const [treatment, setTreatment] = useState(defaultTreatment);
  const [dateValue, setDateValue] = useState("");
  const [timeSlot, setTimeSlot] = useState(BOOKING_TIME_SLOTS[0]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [contactMethod, setContactMethod] = useState(BOOKING_CONTACT_METHODS[0]);
  const [preferredWay, setPreferredWay] = useState("");
  const [personalRequest, setPersonalRequest] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (defaultTreatment) {
      setTreatment(defaultTreatment);
    }
  }, [defaultTreatment]);

  useEffect(() => {
    let instance: { destroy: () => void } | null = null;
    let mounted = true;

    async function initFlatpickr() {
      if (!dateInputRef.current) return;
      const flatpickrModule = await import("flatpickr");
      if (!mounted || !dateInputRef.current) return;
      const fp = flatpickrModule.default(dateInputRef.current, {
        dateFormat: "d/m/Y",
        minDate: "today",
        allowInput: false,
        onChange: (_selectedDates, dateStr) => {
          setDateValue(dateStr);
        },
      });
      instance = fp;
    }

    initFlatpickr();

    return () => {
      mounted = false;
      instance?.destroy();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setFullName("");
    setTreatment("");
    setDateValue("");
    setTimeSlot(BOOKING_TIME_SLOTS[0]);
    setEmail("");
    setPhone("");
    setContactMethod(BOOKING_CONTACT_METHODS[0]);
    setPreferredWay("");
    setPersonalRequest("");
  };

  return (
    <div
      className="booking__form--popup-content"
      data-lenis-prevent=""
      style={
        standalone
          ? {
              width: "100%",
              maxWidth: "960px",
              height: "auto",
              margin: "0 auto",
            }
          : undefined
      }
    >
      {!standalone && onClose && (
        <div
          className="close__btn booking__form"
          role="button"
          tabIndex={0}
          aria-label="Close booking form"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onClose();
          }}
        >
          <div className="w-embed">
            <ModalCloseSvg />
          </div>
        </div>
      )}

      <div>
        <h2 className="heading-12">booking form</h2>
        <p className="paragraph-16">
          Please fill in this form to book an appointment online!
        </p>
      </div>

      <div className="form-block w-form">
        {!submitted ? (
          <form id="email-form" name="email-form" className="form" onSubmit={handleSubmit}>
            <div
              id="w-node-c9d07856-597e-bf65-52c3-f4a244caebdd-03a95937"
              className="form__group"
            >
              <label htmlFor="firstName" className="form__label">
                Full Name<span className="mandatory">*</span>
              </label>
              <input
                className="form__input w-input"
                maxLength={256}
                name="name"
                placeholder="Full Name..."
                type="text"
                id="firstName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div
              id="w-node-e5fb4e1b-eb55-f87d-85e5-42889d22d608-03a95937"
              className="form__group treatment"
            >
              <label htmlFor="Treatment-2" className="form__label">
                Treatment<span className="mandatory">*</span>
              </label>
              <select
                id="Treatment-2"
                name="Treatment"
                className="form__input treatment w-select"
                required
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
              >
                <option value="">Select one of these options</option>
                {BOOKING_TREATMENTS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div
              id="w-node-_7be90e85-8aa8-b6c9-9c3b-10644cbe4dfb-03a95937"
              className="form__group"
            >
              <label htmlFor="Date" className="form__label">
                Date<span className="mandatory">*</span>
              </label>
              <input
                ref={dateInputRef}
                className="form__input w-input"
                maxLength={256}
                name="Date"
                placeholder="dd/mm/yyyy"
                type="text"
                id="Date"
                required
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
              />
            </div>

            <div
              id="w-node-b7b260f6-c5ef-4f21-1fa1-0cfb305a4b24-03a95937"
              className="form__group time"
            >
              <label htmlFor="Hour" className="form__label">
                Time <span className="mandatory">*</span>
              </label>
              <select
                id="Hour"
                name="Hour"
                required
                className="form__input time w-select"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                {BOOKING_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div
              id="w-node-ec57fb94-f19c-8fd5-d3d1-36e1239b7e3e-03a95937"
              className="div-block-66"
            >
              <div
                id="w-node-cceea710-8f9a-d323-4284-65fbdd9f45c0-03a95937"
                className="form__group _3-items"
              >
                <label htmlFor="Email" className="form__label">
                  Email
                </label>
                <input
                  className="form__input w-input"
                  maxLength={256}
                  name="Email"
                  placeholder="Email..."
                  type="email"
                  id="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div
                id="w-node-_3ce01991-8429-f4d5-f3e6-78b8577708d2-03a95937"
                className="form__group _3-items"
              >
                <label htmlFor="Phone" className="form__label">
                  Phone <span className="mandatory">*</span>
                </label>
                <input
                  className="form__input w-input"
                  maxLength={256}
                  name="Phone"
                  placeholder="Phone..."
                  type="tel"
                  id="Phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div
                id="w-node-_299b2f12-4d3c-ad6e-7a09-74575e8c6435-03a95937"
                className="form__group treatment"
              >
                <label htmlFor="Contact-Method" className="form__label">
                  Contact Method <span className="mandatory">*</span>
                </label>
                <select
                  id="Contact-Method"
                  name="Contact-Method"
                  className="form__input treatment w-select"
                  value={contactMethod}
                  onChange={(e) => {
                    const next = e.target.value;
                    setContactMethod(next);
                    if (next !== "Others") setPreferredWay("");
                  }}
                >
                  {BOOKING_CONTACT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div
                id="w-node-_35a170c1-9e38-f4c1-cbbf-2da32a742f54-03a95937"
                className="form__group other"
                style={{
                  maxHeight: contactMethod === "Others" ? "200px" : "0px",
                  overflow: "hidden",
                  transition: "max-height 350ms ease",
                }}
              >
                <label htmlFor="Preferred-Way" className="form__label">
                  Let us know how to contact you : <span className="mandatory">*</span>
                </label>
                <textarea
                  id="Preferred-Way"
                  name="Preferred-Way"
                  maxLength={5000}
                  placeholder="Your preferred platform, number, or social media ID"
                  className="form__input textarea w-input"
                  required={contactMethod === "Others"}
                  value={preferredWay}
                  onChange={(e) => setPreferredWay(e.target.value)}
                />
              </div>
            </div>

            <div
              id="w-node-_77666908-2405-0dc4-5e20-76a9b3928b73-03a95937"
              className="form__group"
            >
              <label htmlFor="personalRequest" className="form__label">
                Any personal request?
              </label>
              <textarea
                id="personalRequest"
                name="personalRequest"
                maxLength={5000}
                placeholder="Type in your message here..."
                className="form__input textarea w-input"
                value={personalRequest}
                onChange={(e) => setPersonalRequest(e.target.value)}
              />
            </div>

            <div
              id="w-node-_960d19dc-c267-6152-47e0-7bf4ff5c07b6-03a95937"
              className="form__group checkbox__group"
            />

            <div
              id="w-node-_59677fdd-d081-f5c8-123e-dbc7a7e50e0c-03a95937"
              className="form__group"
            >
              <div className="booking__submit">
                <input
                  type="submit"
                  className="button-2 booking__submit w-button"
                  value="Submit"
                />
              </div>
            </div>
          </form>
        ) : (
          <div className="w-form-done" style={{ display: "block" }}>
            <div className="flex flex-col items-center gap-3 py-4">
              <CheckCircle2 className="h-10 w-10 text-[#405e38]" strokeWidth={1.6} />
              <div className="text-lg font-medium text-[#382718]">
                Thank you! Your submission has been received!
              </div>
              <p className="text-sm text-[#382718]/80">
                {fullName} — {treatment || "Selected Treatment"} on {dateValue || "your chosen date"}{" "}
                at {timeSlot}. We will reach out via {contactMethod}.
              </p>
              <button
                type="button"
                className="button-2 mt-2"
                onClick={resetForm}
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface BookingModalProps {
  isOpen: boolean;
  defaultTreatment?: string;
  onClose: () => void;
}

export function BookingModal({ isOpen, defaultTreatment, onClose }: BookingModalProps) {
  return (
    <div
      className={`booking__form--popup popup${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <BookingFormContent defaultTreatment={defaultTreatment} onClose={onClose} />
    </div>
  );
}
