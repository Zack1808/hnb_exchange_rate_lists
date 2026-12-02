import React from "react";
import {
  FaCopyright,
  FaFacebookSquare,
  FaLinkedin,
  FaInstagramSquare,
  FaYoutube,
  FaEnvelope,
} from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";

import Button from "../common/Button";

const HNB_LINKS = [
  { href: "https://www.hnb.hr/mapa-sadrzaja", label: "Mapa sadržaja" },
  { href: "https://www.hnb.hr/novo-i-azurirano", label: "Novo i ažurirano" },
  { href: "https://www.hnb.hr/korisni-linkovi", label: "Korisni linkovi" },
  { href: "https://www.hnb.hr/uvjeti-koristenja", label: "Uvjeti korištenja" },
  {
    href: "https://www.hnb.hr/zastita-osobnih-podataka",
    label: "Zaštita osobnih podataka",
  },
  { href: "https://www.hnb.hr/pristupacnost", label: "Pristupačnost" },
  {
    href: "https://www.hnb.hr/cookiepolicy",
    label: "Politika korištenja kolačića",
  },
] as const;

const SOCIAL_LINKS: { href: string; label: string; Icon: IconType }[] = [
  {
    href: "https://www.facebook.com/hnb.hr/",
    label: "Facebook",
    Icon: FaFacebookSquare,
  },
  {
    href: "https://www.linkedin.com/company/croatian-national-bank",
    label: "LinkedIn",
    Icon: FaLinkedin,
  },
  {
    href: "https://www.instagram.com/hrvatska_narodna_banka/",
    label: "Instagram",
    Icon: FaInstagramSquare,
  },
  { href: "https://x.com/HNB_HR", label: "X", Icon: FaSquareXTwitter },
  {
    href: "https://www.youtube.com/channel/UCotSpU9O5WMhPedWsR2jlXg",
    label: "YouTube",
    Icon: FaYoutube,
  },
  {
    href: "https://www.hnb.hr/e-mail-obavijesti",
    label: "RSS/E-mail obavijesti",
    Icon: FaEnvelope,
  },
];

const FOOTER_LINK_CLASSES =
  "text-sm py-2! px-2! border-none focus-visible:ring-white! focus-visible:ring-offset-red-600!";

const Footer: React.FC = () => {
  return (
    <footer className="bg-red-600 text-white flex flex-col justify-center items-center px-3 py-10 font-semibold gap-3 divide-y-1 divide-white">
      <div className="flex md:flex-row flex-col w-full md:divide-x-1 divide-white md:max-w-screen-2xl md:divide-y-0 divide-y-1">
        <address className="w-full md:pb-5 md:pt-0 py-5 px-3 not-italic">
          <h2 className="text-white font-bold uppercase text-base mb-2">
            Hrvatska Narodna Banka
          </h2>
          <p className="text-white text-sm">Trg hrvatskih velikana 3</p>
          <p className="text-white text-sm">10000 Zagreb</p>
          <p className="text-white text-sm">Republika Hrvatska</p>
          <p className="text-white text-sm flex gap-2 items-center">
            Telefon:
            <Button
              variant="primary"
              href="tel:+38514564555"
              className={`${FOOTER_LINK_CLASSES} px-0! underline`}
            >
              +385 1 45 64 555
            </Button>
          </p>
        </address>

        <nav
          aria-label="Poveznice HNB-a"
          className="w-full md:pb-5 md:pt-0 py-5 px-3"
        >
          <ul>
            {HNB_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Button
                  variant="primary"
                  className={FOOTER_LINK_CLASSES}
                  href={href}
                  target="_blank"
                >
                  {label}
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        <nav
          aria-label="Društvene mreže HNB-a"
          className="w-full md:pb-5 md:pt-0 py-5 px-3"
        >
          <ul>
            {SOCIAL_LINKS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Button
                  className={FOOTER_LINK_CLASSES}
                  href={href}
                  target="_blank"
                  variant="primary"
                >
                  <Icon aria-hidden="true" className="text-2xl" />
                  {label}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <p className="w-full md:max-w-screen-2xl py-5 px-3">
        <strong>Napomena:</strong> Ova stranica nije službena internetska
        stranica Hrvatske narodne banke (HNB). Podaci prikazani na ovoj stranici
        preuzeti su iz javno dostupnih izvora HNB-a. Sva prava na podatke i
        sadržaj pripadaju Hrvatskoj narodnoj banci. Za službene i ažurirane
        informacije posjetite službenu internetsku stranicu HNB-a.
      </p>
      <p className="flex gap-3 font-semibold items-center pt-6">
        <FaCopyright aria-hidden="true" />
        <span className="sr-only">Autorska prava</span> JPN
      </p>
    </footer>
  );
};

export default Footer;
