import type { PublicPlan } from "@/lib/public-plans";
import type { LandingContent } from "./content/types";
import { LandingAnalytics } from "./landing-analytics";
import { LandingJsonLd } from "./landing-json-ld";
import { BeforeAfter } from "./sections/before-after";
import { Benefits, UseCases } from "./sections/benefits";
import { DualValue } from "./sections/dual-value";
import { Hero } from "./sections/hero";
import { HowItWorks } from "./sections/how-it-works";
import { Impact } from "./sections/impact";
import { LandingFooter } from "./sections/landing-footer";
import { LandingHeader } from "./sections/landing-header";
import { LeadForm } from "./sections/lead-form";
import { Levers } from "./sections/levers";
import { PatientJourney } from "./sections/patient-journey";
import { Pricing } from "./sections/pricing";
import { Problem } from "./sections/problem";
import { AestheticModule, DermModule } from "./sections/service-modules";
import { Faq, Testimonials } from "./sections/testimonials-faq";
import { WhatIs } from "./sections/what-is";
import "./landing.css";

/** Landing comercial (ruta `/`): el orden de las secciones es el del brief. */
export function CommercialLanding({
  content,
  plans,
  siteUrl,
}: {
  content: LandingContent;
  plans: PublicPlan[];
  siteUrl: string;
}) {
  return (
    <div className="landing min-h-dvh w-full">
      <a
        href="#contenido"
        className="sr-only z-[60] rounded-full bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <LandingHeader content={content.nav} />
      <main id="contenido">
        <Hero content={content.hero} />
        <DualValue content={content.dual} />
        <Problem content={content.business.problem} />
        <PatientJourney content={content.business.journey} />
        <BeforeAfter content={content.business.beforeAfter} />
        <Levers content={content.business.levers} />
        <Impact content={content.business.impact} />
        <WhatIs content={content.whatIs} />
        <AestheticModule content={content.aesthetic} />
        <DermModule content={content.derm} />
        <HowItWorks content={content.steps} />
        <Benefits content={content.benefits} />
        <UseCases content={content.useCases} />
        <Pricing content={content.pricing} plans={plans} />
        <Testimonials content={content.testimonials} />
        <Faq content={content.faq} />
        <LeadForm content={content.form} plans={plans.map(({ id, name }) => ({ id, name }))} />
      </main>
      <LandingFooter content={content.footer} />
      <LandingJsonLd content={content} siteUrl={siteUrl} />
      <LandingAnalytics />
    </div>
  );
}
