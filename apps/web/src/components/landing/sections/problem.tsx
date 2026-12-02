import { ArrowRight, Hourglass, ShoppingBag, Table2, UserMinus } from "lucide-react";
import type { BusinessContent } from "../content/types";
import { Reveal } from "../reveal";
import { SectionHeading, sectionWrap } from "../landing-ui";

const ICONS = [UserMinus, Table2, Hourglass, ShoppingBag];

/** «El problema del sector»: cuatro cifras y la franja con la solución. */
export function Problem({ content }: { content: BusinessContent["problem"] }) {
  return (
    <section id="problema" className="scroll-mt-20 bg-[#05101f] py-16 text-white sm:py-24">
      <div className={sectionWrap}>
        <SectionHeading align="left" tone="dark" kicker={content.kicker} title={content.title} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.stats.map((stat, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={stat.value} delay={i * 80}>
                <article className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <Icon className="size-6 text-[#2dd4bf]" aria-hidden />
                  <p className="mt-5 text-2xl font-extrabold">{stat.value}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">{stat.label}</p>
                  <p className="mt-2 text-sm text-slate-400">{stat.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={200}>
          <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-[#0b2a52] to-[#0e3b4f] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <p className="max-w-2xl text-lg font-bold text-balance">{content.solution}</p>
            <a
              href="#servicios"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-(--landing-navy) transition-transform hover:-translate-y-0.5"
            >
              {content.solutionCta}
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
