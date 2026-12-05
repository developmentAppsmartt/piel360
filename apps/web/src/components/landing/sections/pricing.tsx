import { ChevronDown, Info } from "lucide-react";
import { plansForTab, type PublicPlan } from "@/lib/public-plans";
import { cn } from "@/lib/utils";
import type { LandingContent } from "../content/types";
import { LeadCta } from "../lead-cta";
import { SectionHeading, btnPrimary, sectionWrap } from "../landing-ui";
import {
  PricingSelector,
  type PricingPanelKey,
  type PricingSegment,
  type PricingType,
} from "./pricing-selector";
import { PricingCard, isCustomPrice } from "./pricing-card";
import { PricingFamilies } from "./pricing-families";
import { PricingTable } from "./pricing-table";

const TYPES: PricingType[] = ["aesthetic", "derm"];
const SEGMENTS: PricingSegment[] = ["individual", "business"];

const inSegment = (plan: PublicPlan, segment: PricingSegment) =>
  segment === "individual" ? plan.planType === "individual" : plan.planType !== "individual";

const byPrice = (a: PublicPlan, b: PublicPlan) => a.customerPrice - b.customerPrice;

/** Con tres planes con precio o más se recomienda el del medio, como en las
 * tablas de precios habituales. El catálogo no guarda cuál es el «más vendido». */
function featuredIndex(sorted: PublicPlan[]) {
  return sorted.length >= 3 ? Math.floor(sorted.length / 2) : -1;
}

function FamilyPlans({
  plans,
  content,
  interest,
}: {
  plans: PublicPlan[];
  content: LandingContent["pricing"];
  interest: PricingType;
}) {
  const sorted = [...plans].sort(byPrice);
  const featured = featuredIndex(sorted);
  return (
    <>
      <div
        className={cn(
          "mx-auto grid gap-6 pt-3 md:grid-cols-2",
          sorted.length >= 3 ? "max-w-6xl lg:grid-cols-3" : "max-w-4xl",
        )}
      >
        {sorted.map((plan, i) => (
          <PricingCard key={plan.id} plan={plan} copy={content} featured={i === featured} interest={interest} />
        ))}
      </div>
      {sorted.length > 1 ? (
        <details className="group mt-8">
          <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-2 rounded-full border border-(--landing-line) bg-white px-5 py-2.5 text-sm font-semibold text-(--landing-navy) [&::-webkit-details-marker]:hidden">
            {content.compare}
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="mt-5">
            <PricingTable plans={sorted} copy={content} featured={featured} />
          </div>
        </details>
      ) : null}
    </>
  );
}

function Panel({
  plans,
  type,
  segment,
  content,
}: {
  plans: PublicPlan[];
  type: PricingType;
  segment: PricingSegment;
  content: LandingContent["pricing"];
}) {
  // Los «a la medida» (precio 0) no van en tarjetas: los cubre la franja
  // «A la medida · Cotizar» de abajo; en una tarjeta quedaban solos en otra fila.
  const visible = plansForTab(plans, type).filter(
    (plan) => inSegment(plan, segment) && !isCustomPrice(plan),
  );
  // En la pestaña estética conviven el análisis estético y el fototipo: se
  // separan para que cada vista muestre a lo sumo sus tres niveles.
  const families = (
    type === "aesthetic"
      ? [
          { key: "aesthetic", label: content.families.aesthetic, plans: visible.filter((p) => p.saleType !== "fototipo") },
          { key: "fototipo", label: content.families.fototipo, plans: visible.filter((p) => p.saleType === "fototipo") },
        ]
      : [{ key: type, label: content.tabs[type], plans: visible }]
  ).filter((family) => family.plans.length > 0);

  return (
    <>
      <p className="mb-6 flex items-center justify-center gap-2 text-sm text-(--landing-muted)">
        <Info className="size-4 text-(--landing-turquoise-ink)" aria-hidden />
        {content.showing(visible.length, segment, content.tabs[type].toLowerCase())}
      </p>
      {families.length > 0 ? (
        <PricingFamilies
          families={families.map((family) => ({
            key: family.key,
            label: family.label,
            content: <FamilyPlans plans={family.plans} content={content} interest={type} />,
          }))}
        />
      ) : (
        <div className="rounded-3xl border border-(--landing-line) bg-white p-8 text-center text-(--landing-muted)">
          {content.empty}
        </div>
      )}
      <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-[#0b2a52] to-[#1d6bff] p-5 text-white sm:flex-row sm:px-7">
        <p className="text-sm">
          <span className="font-bold">{content.custom.title}.</span> {content.custom.text}
        </p>
        <LeadCta
          preset={{ interest: type, intent: "custom_plan" }}
          className={cn(btnPrimary, "min-h-10 bg-white text-(--landing-navy) shadow-none hover:bg-white")}
        >
          {content.custom.cta}
        </LeadCta>
      </div>
    </>
  );
}

export function Pricing({ content, plans }: { content: LandingContent["pricing"]; plans: PublicPlan[] }) {
  const panels = Object.fromEntries(
    TYPES.flatMap((type) =>
      SEGMENTS.map((segment) => [
        `${type}-${segment}`,
        <Panel key={`${type}-${segment}`} plans={plans} type={type} segment={segment} content={content} />,
      ]),
    ),
  ) as Record<PricingPanelKey, React.ReactNode>;

  return (
    <section id="planes" className="scroll-mt-20 bg-(--landing-mist) py-16 sm:py-24">
      <div className={sectionWrap}>
        <SectionHeading kicker={content.kicker} title={content.title} text={content.text} />
        <PricingSelector typeLabel={content.typeLabel} types={content.tabs} segments={content.segments} panels={panels} />
        <p className="mt-6 text-center text-xs text-(--landing-muted)">{content.taxNote}</p>
      </div>
    </section>
  );
}
