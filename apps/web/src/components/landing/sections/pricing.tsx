import { Info } from "lucide-react";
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
import { PricingTable } from "./pricing-table";

const TYPES: PricingType[] = ["aesthetic", "derm"];
const SEGMENTS: PricingSegment[] = ["individual", "business"];

const inSegment = (plan: PublicPlan, segment: PricingSegment) =>
  segment === "individual" ? plan.planType === "individual" : plan.planType !== "individual";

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
  const visible = plansForTab(plans, type).filter((plan) => inSegment(plan, segment));
  return (
    <>
      <p className="mb-4 flex items-center gap-2 text-sm text-(--landing-muted)">
        <Info className="size-4 text-(--landing-turquoise-ink)" aria-hidden />
        {content.showing(visible.length, segment, content.tabs[type].toLowerCase())}
      </p>
      {visible.length > 0 ? (
        <PricingTable plans={visible} copy={content} interest={type} />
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
