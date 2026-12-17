"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { KalmLogoSvg } from "./icons/KalmBrandIcons";

interface StandaloneSubpageLayoutProps {
  title: string;
  showBookLink?: boolean;
  children: React.ReactNode;
}

export function StandaloneSubpageLayout({
  title,
  showBookLink = true,
  children,
}: StandaloneSubpageLayoutProps) {
  return (
    <div className="standalone-page-shell">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#382718]/20 pb-5">
        <Link
          href="/reference"
          className="inline-flex items-center gap-2 rounded-full border border-[#382718] px-4 py-2 text-sm text-[#382718] transition-colors hover:bg-[#382718] hover:text-[#fff7f0]"
          style={{ fontFamily: '"Century Gothic", Arial, sans-serif' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Kalm Moments</span>
        </Link>

        <Link
          href="/reference"
          className="flex items-center gap-3 text-[#382718]"
          aria-label="Kalm Moments Home"
        >
          <div className="h-9 w-7 [&_path]:fill-[#382718]">
            <KalmLogoSvg />
          </div>
          <span
            className="text-xl uppercase tracking-[0.15em]"
            style={{ fontFamily: 'Quichesans, Arial, sans-serif' }}
          >
            {title}
          </span>
        </Link>

        {showBookLink ? (
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 rounded-full border border-[#382718] px-5 py-2 text-sm text-[#382718] transition-colors hover:bg-[#382718] hover:text-[#fff7f0]"
            style={{ fontFamily: '"Century Gothic", Arial, sans-serif' }}
          >
            <Calendar size={15} />
            <span>Book an Appointment</span>
          </Link>
        ) : (
          <div className="w-[140px]" />
        )}
      </header>

      <main>{children}</main>
    </div>
  );
}
