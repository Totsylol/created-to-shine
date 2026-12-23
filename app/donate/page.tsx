import type { Metadata } from "next";
import Section from "@/components/Section";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Give online to Created To Shine Ministries. Learn about our 501(c)(3) status.",
};

const DONATE_URL = "https://link.clover.com/urlshortener/ybryNZ";

export default function DonatePage() {
  return (
    <Section tone="cream" className="min-h-[60vh]">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold-dark">Donate</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy">
          Give Online
        </h1>
        <p className="mt-5 leading-relaxed text-ink/80">
          Your gift helps individuals with disabilities and their families grow,
          belong, and thrive. Giving online is secure and takes just a minute.
        </p>

        <div className="mt-8">
          <a
            href={DONATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md bg-gold px-8 py-3 text-base font-semibold text-navy transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-gold-light hover:shadow-md active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            Give Now
          </a>
        </div>

        <div className="mt-8 rounded-xl border border-gold/30 bg-cream-dark p-6 text-left">
          <h2 className="font-serif text-lg font-semibold text-navy">
            Nonprofit Status
          </h2>
          <dl className="mt-3 space-y-3 text-sm text-ink/80">
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-medium text-navy">EIN</dt>
              <dd>42-4268107</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-medium text-navy">Status</dt>
              <dd>501(c)(3) as of July 17, 2026</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-medium text-navy">Public charity status</dt>
              <dd>170(b)(1)(A)(vi)</dd>
            </div>
          </dl>
        </div>

        <p className="mt-6 text-sm text-ink/70">
          Prefer another way to give? <a href="/contact" className="font-medium text-blue underline underline-offset-2 hover:text-navy">Contact us</a> and we&apos;ll help.
        </p>
      </div>
    </Section>
  );
}
