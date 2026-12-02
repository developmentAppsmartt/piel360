import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BusinessContent } from "../content/types";
import { Reveal } from "../reveal";
import { SectionHeading, sectionWrap } from "../landing-ui";

/** «Dónde se pierde el ingreso»: las etapas sin seguimiento y, al final, el
 * ciclo con PIEL 360 resaltado. */
export function PatientJourney({ content }: { content: BusinessContent["journey"] }) {
  const last = content.stages.length - 1;
  return (
    <section className="py-16 sm:py-24">
      <div className={sectionWrap}>
        <SectionHeading align="left" kicker={content.kicker} title={content.title} />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.stages.map((stage, i) => {
            const good = i === last;
            const Arrow = good ? ArrowUp : ArrowDown;
            return (
              <Reveal as="li" key={stage.when} delay={i * 80}>
                <article
                  className={cn(
                    "flex h-full flex-col rounded-3xl p-6",
                    good ? "bg-[#05101f] text-white" : "bg-(--landing-mist)",
                  )}
                >
                  <p className={cn("text-xs font-bold uppercase", good ? "text-[#7dd3fc]" : "text-(--landing-medical)")}>
                    {stage.when}
                  </p>
                  <h3 className={cn("mt-2 text-lg font-bold", good ? "text-white" : "text-(--landing-navy)")}>
                    {stage.title}
                  </h3>
                  <p className={cn("mt-2 flex-1 text-sm", good ? "text-slate-300" : "text-(--landing-muted)")}>
                    {stage.text}
                  </p>
                  <p
                    className={cn(
                      "mt-4 flex items-center gap-1 text-sm font-semibold",
                      good ? "text-[#2dd4bf]" : "text-red-600",
                    )}
                  >
                    <Arrow className="size-4" aria-hidden />
                    {stage.outcome}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
