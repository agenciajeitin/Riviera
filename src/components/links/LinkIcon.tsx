import React from "react";
import { Facebook, Globe, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { FreshaLogoSvg } from "@/components/landing/ui/FreshaLogoSvg";
import { GoogleGIcon } from "@/components/landing/ui/GoogleLogoSvg";
import { TikTokIcon, WhatsAppIcon } from "@/components/landing/ui/SocialIcons";

const SIZE = 20;
const line = { size: SIZE, strokeWidth: 1.75 };
const solid = { size: SIZE, strokeWidth: 0.75, fill: "currentColor" };

/** Como reconhecer cada serviço pelo endereço, na ordem em que é conferido */
const ICONS: [address: RegExp, icon: React.ReactElement][] = [
  [/^tel:/, <Phone key="phone" {...line} />],
  [/^mailto:/, <Mail key="mail" {...line} />],
  [/\bfresha\.com$/, <FreshaLogoSvg key="fresha" size={SIZE} />],
  [/\b(wa\.me|whatsapp\.com)$/, <WhatsAppIcon key="whatsapp" size={SIZE} />],
  [/\binstagram\.com$/, <Instagram key="instagram" {...line} />],
  [/\btiktok\.com$/, <TikTokIcon key="tiktok" size={SIZE} />],
  [/\b(facebook\.com|fb\.com|fb\.me)$/, <Facebook key="facebook" {...solid} />],
  [/\b(youtube\.com|youtu\.be)$/, <Youtube key="youtube" {...line} />],
  [/\blinkedin\.com$/, <Linkedin key="linkedin" {...solid} />],
  [/\bmaps\.apple\.com$/, <MapPin key="map" {...line} />],
  [/\b(google\.[a-z.]+|goo\.gl|g\.page)$/, <GoogleGIcon key="google" size={SIZE} />],
];

/** O desenho sai do endereço do link: quem edita não precisa escolher */
export function LinkIcon({ url }: { url: string }) {
  const place = /^(?:https?:\/\/)?([^/?#]*)/i.exec(url)?.[1].toLowerCase() ?? "";
  const icon = ICONS.find(([address]) => address.test(place))?.[1] ?? <Globe {...line} />;
  return (
    <span className="rv-links__icon" aria-hidden="true">
      {icon}
    </span>
  );
}
