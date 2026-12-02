import type { BusinessContent } from "../content/types";
import { LeadCta } from "../lead-cta";
import { Reveal } from "../reveal";
import { btnPrimary, sectionWrap } from "../landing-ui";

/** «Impacto en el negocio»: cuatro cifras y la invitación a calcularlo en
 * una demo. */
export function Impact({ content }: { content: BusinessContent["impact"] }) {
  return (
    <section className="py-16 sm:py-24">
      <div className={sectionWrap}>
        <Reveal>
          <div className="grid items-center gap-10 rounded-[2rem] bg-(--landing-mist) p-8 sm:p-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-(--landing-medical) uppercase">{content.kicker}</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-balance text-(--landing-navy) sm:text-4xl">
                {content.title}
              </h2>
              <p className="mt-4 text-(--landing-muted)">{content.text}</p>
              <LeadCta preset={{ intent: "demo" }} className={`${btnPrimary} mt-7`}>
                {content.cta}
              </LeadCta>
            </div>
            <ul className="grid grid-cols-2 gap-4">
              {content.stats.map((stat) => (
                <li key={stat.label} className="rounded-3xl bg-white p-6 text-center shadow-sm">
                  <p className="text-3xl font-extrabold text-(--landing-electric)">{stat.value}</p>
                  <p className="mt-1 text-sm text-(--landing-muted)">{stat.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
