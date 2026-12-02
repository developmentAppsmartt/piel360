import { CalendarCheck, RefreshCw, ShoppingBag } from "lucide-react";
import type { BusinessContent } from "../content/types";
import { Reveal } from "../reveal";
import { SectionHeading, sectionWrap } from "../landing-ui";

const ICONS = [CalendarCheck, RefreshCw, ShoppingBag];

/** «Tres palancas» y la secuencia automática de seguimiento. */
export function Levers({ content }: { content: BusinessContent["levers"] }) {
  return (
    <section className="bg-[#05101f] py-16 text-white sm:py-24">
      <div className={sectionWrap}>
        <SectionHeading align="left" tone="dark" kicker={content.kicker} title={content.title} />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {content.items.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={item.title} delay={i * 80}>
                <article className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#1d6bff]/20 text-[#7dd3fc]">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{item.text}</p>
                  <p className="mt-5 text-3xl font-extrabold text-[#2dd4bf]">{item.value}</p>
                  <p className="text-xs text-slate-400">{item.label}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={200}>
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="font-bold">{content.sequenceTitle}</h3>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {content.sequence.map((step) => (
                <li key={step.day} className="rounded-2xl bg-white/[0.06] p-4">
                  <p className="text-sm font-bold text-[#2dd4bf]">{step.day}</p>
                  <p className="mt-1 text-sm text-slate-300">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
