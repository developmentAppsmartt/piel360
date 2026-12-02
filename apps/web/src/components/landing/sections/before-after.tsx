import { Check, X } from "lucide-react";
import type { BusinessContent } from "../content/types";
import { Reveal } from "../reveal";
import { SectionHeading, sectionWrap } from "../landing-ui";

/** «Así cambia su clínica en tres meses»: sin y con PIEL 360. */
export function BeforeAfter({ content }: { content: BusinessContent["beforeAfter"] }) {
  return (
    <section className="bg-(--landing-mist) py-16 sm:py-24">
      <div className={`${sectionWrap} max-w-5xl`}>
        <SectionHeading kicker={content.kicker} title={content.title} />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Reveal>
            <article className="h-full rounded-3xl border border-(--landing-line) bg-white p-7">
              <h3 className="text-xl font-bold text-slate-500">{content.without.title}</h3>
              <ul className="mt-5 space-y-3">
                {content.without.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-(--landing-muted)">
                    <X className="mt-0.5 size-4 shrink-0 text-red-500" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
          <Reveal delay={120}>
            <article className="h-full rounded-3xl bg-gradient-to-br from-[#1d6bff] to-[#0b2a52] p-7 text-white shadow-[0_30px_70px_-30px_rgba(29,107,255,0.7)]">
              <h3 className="text-xl font-bold">{content.with.title}</h3>
              <ul className="mt-5 space-y-3">
                {content.with.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-blue-50">
                    <Check className="mt-0.5 size-4 shrink-0 text-[#5eead4]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
