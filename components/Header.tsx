"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/get-involved", label: "Get Involved" },
  { href: "/donate", label: "Donate" },
  { href: "/events", label: "Events" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="sticky top-0 z-50 border-b border-gold/30 bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3" onClick={() => setOpen(false)}>
          <Image
            src="/images/brand-symbol-two-tone.webp"
            alt=""
            width={72}
            height={72}
            className="h-14 w-14 shrink-0 object-contain sm:h-[72px] sm:w-[72px]"
            priority
          />
          <span className="min-w-0 font-serif text-base font-bold leading-tight text-navy sm:text-2xl lg:text-3xl xl:whitespace-nowrap">
            Created To Shine
            <span className="block whitespace-nowrap text-xs font-sans font-medium tracking-wide text-gold-dark sm:text-sm lg:text-base">
              MINISTRIES
            </span>
          </span>
        </Link>

        <nav className="hidden xl:flex xl:items-center xl:gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-base font-medium transition-colors ${
                  active
                    ? "bg-navy text-cream"
                    : "text-navy hover:bg-navy/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center rounded-md p-2 text-navy xl:hidden"
          ref={toggleRef}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="h-9 w-9"
          >
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
            )}
          </svg>
        </button>
      </div>

      <div
        id="mobile-navigation"
        className={open ? "xl:hidden" : "hidden"}
      >
        <nav aria-label="Mobile navigation" className="max-h-[calc(100dvh-89px)] overflow-y-auto overscroll-contain border-t border-gold/30 bg-cream px-4 pb-4 pt-2 sm:max-h-[calc(100dvh-105px)]">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-4 py-2.5 text-lg font-medium transition-colors ${
                    active ? "bg-navy text-cream" : "text-navy hover:bg-navy/10"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
