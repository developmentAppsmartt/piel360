import { Check, Sparkles, Users } from "lucide-react";
import { formatCOP } from "@/components/payments/subscription-utils";
import { planCostPerAnalysis, publicPlanFeatures, type PublicPlan } from "@/lib/public-plans";
import { cn } from "@/lib/utils";
import type { LandingContent } from "../content/types";
import { LeadCta } from "../lead-cta";
import { btnPrimary } from "../landing-ui";

type PricingCopy = LandingContent["pricing"];

const MAX_FEATURES = 5;

/** Los planes «a la medida» se guardan con precio 0: no van en tarjetas. */
export const isCustomPrice = (plan: PublicPlan) => !(plan.customerPrice > 0);

/** Tarjeta de un plan: el precio, lo que rinde (análisis y costo por
 * análisis) y lo principal que incluye. El detalle completo va en la
 * comparación plegable. */
export function PricingCard({
  plan,
  copy,
  featured,
  interest,
}: {
  plan: PublicPlan;
  copy: PricingCopy;
  featured: boolean;
  interest: "aesthetic" | "derm";
}) {
  const included = publicPlanFeatures(plan).filter((f) => f.included);
  const shown = included.slice(0, MAX_FEATURES);
  const perAnalysis = planCostPerAnalysis(plan);

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-[2rem] p-6 sm:p-7",
        featured
          ? "bg-gradient-to-b from-[#0b2a52] to-[#0e3b4f] text-white shadow-[0_30px_80px_-30px_rgba(13,148,136,0.75)] ring-2 ring-[#2dd4bf] lg:-translate-y-3"
          : "border border-(--landing-line) bg-white",
      )}
    >
      {featured ? (
        <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#2dd4bf] px-3.5 py-1 text-xs font-bold whitespace-nowrap text-[#05101f] uppercase">
          <Sparkles className="size-3.5" aria-hidden />
          {copy.popular}
        </span>
      ) : null}

      <h3 className={cn("text-lg font-extrabold", featured ? "text-white" : "text-(--landing-navy)")}>{plan.name}</h3>

      <div className="mt-4">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span
            className={cn("text-4xl font-extrabold tracking-tight", featured ? "text-white" : "text-(--landing-navy)")}
          >
            {formatCOP(plan.customerPrice)}
          </span>
          <span className={cn("text-sm", featured ? "text-slate-300" : "text-(--landing-muted)")}>
            {copy.perPeriod(plan.durationDays)}
          </span>
        </p>
        {plan.ivaEnabled ? (
          <p className={cn("text-xs", featured ? "text-slate-300" : "text-(--landing-muted)")}>{copy.ivaIncluded}</p>
        ) : null}
        {perAnalysis !== null ? (
          <p className={cn("mt-1 text-sm font-semibold", featured ? "text-[#5eead4]" : "text-(--landing-turquoise-ink)")}>
            {copy.perAnalysis(formatCOP(perAnalysis), plan.saleType)}
          </p>
        ) : null}
      </div>

      <div
        className={cn(
          "mt-5 grid grid-cols-2 gap-2 rounded-2xl p-3 text-center",
          featured ? "bg-white/10" : "bg-(--landing-mist)",
        )}
      >
        <div>
          <p className={cn("text-2xl font-extrabold", featured ? "text-white" : "text-(--landing-navy)")}>
            {plan.analysisLimit.toLocaleString("es-CO")}
          </p>
          <p className={cn("text-xs", featured ? "text-slate-300" : "text-(--landing-muted)")}>{copy.analysesLabel}</p>
        </div>
        <div className="flex flex-col items-center justify-center">
          <Users className={cn("size-5", featured ? "text-[#5eead4]" : "text-(--landing-turquoise-ink)")} aria-hidden />
          <p className={cn("mt-1 text-xs", featured ? "text-slate-300" : "text-(--landing-muted)")}>
            {copy.usersLabel(plan.maxUsers)}
          </p>
        </div>
      </div>

      {plan.description ? (
        <p className={cn("mt-4 line-clamp-3 text-sm", featured ? "text-slate-300" : "text-(--landing-muted)")}>
          {plan.description}
        </p>
      ) : null}

      {shown.length > 0 ? (
        <ul className="mt-4 space-y-2 text-sm">
          {shown.map((feature) => (
            <li key={feature.label} className={cn("flex gap-2", featured ? "text-slate-100" : "text-(--landing-ink)")}>
              <Check
                className={cn("mt-0.5 size-4 shrink-0", featured ? "text-[#5eead4]" : "text-(--landing-turquoise)")}
                aria-hidden
              />
              <span className="line-clamp-2">{feature.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {included.length > shown.length ? (
        <p className={cn("mt-2 text-xs", featured ? "text-slate-400" : "text-(--landing-muted)")}>
          {copy.moreFeatures(included.length - shown.length)}
        </p>
      ) : null}

      <div className="mt-auto pt-6">
        <LeadCta
          preset={{ interest, intent: "demo", planId: plan.id }}
          className={cn(
            "inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-sm font-semibold transition-transform hover:-translate-y-0.5",
            featured ? cn(btnPrimary, "bg-[#2dd4bf] text-[#05101f] hover:bg-[#5eead4]") : "border border-(--landing-navy) text-(--landing-navy)",
          )}
        >
          {copy.choosePlan}
        </LeadCta>
      </div>
    </article>
  );
}
