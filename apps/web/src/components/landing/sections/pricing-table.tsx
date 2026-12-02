import { Check, Minus } from "lucide-react";
import { formatCOP } from "@/components/payments/subscription-utils";
import { publicPlanFeatures, type PublicPlan } from "@/lib/public-plans";
import { cn } from "@/lib/utils";
import type { LandingContent } from "../content/types";
import { LeadCta } from "../lead-cta";
import { btnPrimary } from "../landing-ui";

type PricingCopy = LandingContent["pricing"];

/** Con tres planes o más se destaca el del medio, como en las tablas de
 * precios habituales. El catálogo no guarda cuál es el «más vendido». */
const featuredIndex = (count: number) => (count >= 3 ? Math.floor(count / 2) : -1);

const formatCount = (n: number) => n.toLocaleString("es-CO");

function GroupRow({ label, span }: { label: string; span: number }) {
  return (
    <tr>
      <th
        colSpan={span}
        scope="colgroup"
        className="sticky left-0 bg-(--landing-mist)/60 px-5 pt-5 pb-2 text-left text-xs font-bold tracking-[0.15em] text-(--landing-turquoise-ink) uppercase"
      >
        {label}
      </th>
    </tr>
  );
}

/** Una tabla, una columna por plan: precio y «Elegir plan» arriba, volumen y
 * lo que incluye debajo. Reemplaza las tarjetas más la comparación aparte. */
export function PricingTable({
  plans,
  copy,
  interest,
}: {
  plans: PublicPlan[];
  copy: PricingCopy;
  interest: "aesthetic" | "derm";
}) {
  const featured = featuredIndex(plans.length);
  const labels = [...new Set(plans.flatMap((plan) => publicPlanFeatures(plan).map((f) => f.label)))];
  const span = plans.length + 1;
  const cell = (i: number) => cn("px-4 py-3 text-center", i === featured && "bg-[#ecfdf9]");

  return (
    <div className="overflow-x-auto rounded-3xl border border-(--landing-line) bg-white">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="align-bottom">
            <th scope="col" className="sticky left-0 z-10 w-32 bg-white px-3 pb-4 sm:w-56 sm:px-5 text-left text-xs font-bold tracking-[0.15em] text-(--landing-muted) uppercase">
              {copy.featureColumn}
            </th>
            {plans.map((plan, i) => (
              <th key={plan.id} scope="col" className={cn("px-4 pt-6 pb-4 align-bottom", i === featured && "bg-[#ecfdf9]")}>
                {i === featured ? (
                  <span className="mb-2 inline-flex rounded-full bg-(--landing-turquoise-ink) px-2.5 py-0.5 text-[11px] font-bold text-white uppercase">
                    {copy.popular}
                  </span>
                ) : null}
                <p className="text-base font-extrabold text-(--landing-navy)">{plan.name}</p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight text-(--landing-turquoise-ink)">
                  {formatCOP(plan.customerPrice)}
                </p>
                <p className="text-xs font-normal text-(--landing-muted)">{copy.perPeriod(plan.durationDays)}</p>
                {plan.description ? (
                  <p className="mt-2 text-xs font-normal text-(--landing-muted)">{plan.description}</p>
                ) : null}
                <LeadCta
                  preset={{ interest, intent: "demo", planId: plan.id }}
                  className={cn(
                    "mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-full px-4 text-sm font-semibold",
                    i === featured ? btnPrimary : "border border-(--landing-line) text-(--landing-navy) hover:border-(--landing-medical)",
                  )}
                >
                  {copy.choosePlan}
                </LeadCta>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <GroupRow label={copy.groups.volume} span={span} />
          <tr className="border-t border-(--landing-line)">
            <th scope="row" className="sticky left-0 bg-white px-5 py-3 text-left font-medium text-(--landing-ink)">
              {copy.rows.analyses}
            </th>
            {plans.map((plan, i) => (
              <td key={plan.id} className={cn(cell(i), "font-bold text-(--landing-navy)")}>
                {formatCount(plan.analysisLimit)}
              </td>
            ))}
          </tr>
          <tr className="border-t border-(--landing-line)">
            <th scope="row" className="sticky left-0 bg-white px-5 py-3 text-left font-medium text-(--landing-ink)">
              {copy.rows.users}
            </th>
            {plans.map((plan, i) => (
              <td key={plan.id} className={cn(cell(i), "font-semibold text-(--landing-navy)")}>
                {copy.users(plan.maxUsers)}
              </td>
            ))}
          </tr>
          {labels.length > 0 ? <GroupRow label={copy.groups.features} span={span} /> : null}
          {labels.map((label) => (
            <tr key={label} className="border-t border-(--landing-line)">
              <th scope="row" className="sticky left-0 bg-white px-5 py-3 text-left font-medium text-(--landing-ink)">
                {label}
              </th>
              {plans.map((plan, i) => {
                const included = publicPlanFeatures(plan).some((f) => f.label === label && f.included);
                return (
                  <td key={plan.id} className={cell(i)}>
                    {included ? (
                      <Check className="mx-auto size-5 text-(--landing-turquoise)" aria-label="Incluido" />
                    ) : (
                      <Minus className="mx-auto size-5 text-slate-300" aria-label="No incluido" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
