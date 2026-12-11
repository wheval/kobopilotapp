import Link from "next/link";

import { CONTACT_EMAIL, LEGAL_EFFECTIVE_DATE } from "@/lib/site";

export type LegalSection = { heading: string; body: React.ReactNode };

/** Shared layout for Terms, Privacy and Disclaimer: readable sentence-case prose. */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}) {
  return (
    <main className="bg-paper">
      <article className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-sm font-bold text-ink/50">Effective {LEGAL_EFFECTIVE_DATE}</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-ink sm:text-5xl">{title}</h1>
        <div className="mt-5 text-lg leading-relaxed text-ink/80">{intro}</div>

        <div className="mt-10 space-y-9">
          {sections.map((s, i) => (
            <section key={s.heading}>
              <h2 className="text-xl font-extrabold text-ink">
                {i + 1}. {s.heading}
              </h2>
              <div className="mt-2 space-y-3 leading-relaxed text-ink/80 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
                {s.body}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-12 border-t-2 border-hairline pt-6 text-sm text-ink/60">
          {CONTACT_EMAIL ? (
            <p>
              Questions? Email{" "}
              <a className="font-bold text-primary underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          ) : null}
          <p className="mt-2">
            See also our <Link className="font-bold text-primary underline" href="/terms">Terms</Link>,{" "}
            <Link className="font-bold text-primary underline" href="/privacy">Privacy Policy</Link> and{" "}
            <Link className="font-bold text-primary underline" href="/disclaimer">Disclaimer</Link>.
          </p>
        </footer>
      </article>
    </main>
  );
}
