import type { Metadata } from "next";
import "@/css/globals.css";
import { SITE_ASSETS } from "@/data/kalmData";

export const metadata: Metadata = {
  title: "Kalm Moments - Sleep Salon and Massage",
  description:
    "Welcome to your personal sleep salon and massage haven, where relaxation of the body and mind becomes your new weekly ritual.",
  openGraph: {
    title: "Kalm Moments - Sleep Salon and Massage",
    description:
      "Welcome to your personal sleep salon and massage haven, where relaxation of the body and mind becomes your new weekly ritual.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kalm Moments - Sleep Salon and Massage",
    description:
      "Welcome to your personal sleep salon and massage haven, where relaxation of the body and mind becomes your new weekly ritual.",
  },
  icons: {
    icon: SITE_ASSETS.favicon,
    apple: SITE_ASSETS.appleTouchIcon,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={{ ["--contrastcolor" as string]: "#FFF7F0" }}
    >
      <body className="body">{children}</body>
    </html>
  );
}
