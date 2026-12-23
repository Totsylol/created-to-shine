import Image from "next/image";
import Link from "next/link";

// Static on purpose -- a dynamic new Date() here would block prerendering.
// Bump this each January.
const COPYRIGHT_YEAR = 2026;

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/get-involved", label: "Get Involved" },
  { href: "/donate", label: "Donate" },
  { href: "/events", label: "Events" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-gold/30 bg-navy text-cream">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex min-w-0 items-start gap-3 sm:col-span-2 lg:col-span-1">
            <Image
              src="/images/brand-symbol-two-tone.webp"
              alt=""
              width={104}
              height={104}
              className="h-20 w-20 shrink-0 rounded-full bg-cream p-1.5 object-contain sm:h-24 sm:w-24 sm:p-2"
            />
            <div className="min-w-0">
              <p className="font-serif text-lg font-semibold">Created To Shine Ministries</p>
              <p className="mt-1 text-sm text-cream/80">
                A Christ-centered educational ministry equipping individuals with
                disabilities and their families. Serving Wayne County, Michigan.
              </p>
              <p className="mt-2 text-sm text-cream/80">
                Westland, MI 48185
              </p>
            </div>
          </div>

          <div>
            <p className="font-serif text-base font-semibold text-gold-light">Site</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-3 text-sm lg:grid-cols-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="flex min-h-11 items-center text-cream/80 transition-colors hover:text-gold-light lg:min-h-0 lg:py-1">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-serif text-base font-semibold text-gold-light">Nonprofit status</p>
            <ul className="mt-2 space-y-1.5 text-sm text-cream/80">
              <li>EIN: 42-4268107</li>
              <li>501(c)(3) tax-exempt organization as of July 17, 2026</li>
              <li>Public charity status: 170(b)(1)(A)(vi)</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-cream/20 pt-6 text-xs text-cream/60">
          &copy; {COPYRIGHT_YEAR} Created To Shine Ministries. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
