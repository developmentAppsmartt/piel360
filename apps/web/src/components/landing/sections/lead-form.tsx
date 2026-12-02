"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Mail, X } from "lucide-react";
import type { LeadIntent, LeadInterest } from "@piel360/shared";
import { PhoneField } from "@/components/ui/phone-field";
import { cn } from "@/lib/utils";
import type { LandingContent } from "../content/types";
import { LEAD_FORM_ID, LEAD_PRESET_EVENT, type LeadPreset } from "../lead-cta";
import { btnPrimary, sectionWrap } from "../landing-ui";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";
const INTERESTS: LeadInterest[] = ["aesthetic", "derm", "both"];

type Status = "idle" | "sending" | "sent" | "error";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const labelClass = "text-sm font-medium text-slate-300";
const inputClass =
  "mt-1.5 block min-h-12 w-full rounded-xl border border-white/10 bg-[#0b1527] px-4 text-base text-white placeholder:text-slate-500 focus:border-(--landing-electric) focus:outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-(--landing-electric)";

function utmParams() {
  const params = new URLSearchParams(window.location.search);
  const read = (key: string) => params.get(key)?.slice(0, 120) || undefined;
  return { utmSource: read("utm_source"), utmMedium: read("utm_medium"), utmCampaign: read("utm_campaign") };
}

export function LeadForm({
  content,
  plans,
}: {
  content: LandingContent["form"];
  plans: { id: string; name: string }[];
}) {
  const [interest, setInterest] = useState<LeadInterest>("both");
  const [plan, setPlan] = useState<{ id: string; name: string } | null>(null);
  const [customPlan, setCustomPlan] = useState(false);
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const onPreset = (event: Event) => {
      const preset = (event as CustomEvent<LeadPreset>).detail;
      if (preset.interest) setInterest(preset.interest);
      setPlan(plans.find((p) => p.id === preset.planId) ?? null);
      setCustomPlan(preset.intent === "custom_plan");
      setStatus("idle");
    };
    window.addEventListener(LEAD_PRESET_EVENT, onPreset);
    return () => window.removeEventListener(LEAD_PRESET_EVENT, onPreset);
  }, [plans]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent: LeadIntent = customPlan ? "custom_plan" : submitter?.value === "meeting" ? "meeting" : "demo";
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();

    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/public/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          business: text("business"),
          email: text("email"),
          phone: text("phone"),
          interest,
          intent,
          planId: plan?.id,
          website: text("website") || undefined,
          ...utmParams(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
      setPhone("");
      window.gtag?.("event", "generate_lead", { lead_interest: interest, lead_intent: intent });
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id={LEAD_FORM_ID} className="scroll-mt-16 bg-[#05101f] py-16 text-white sm:py-24">
      <div className={`${sectionWrap} grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/40 px-3 py-1 text-xs font-bold tracking-[0.15em] text-[#5eead4] uppercase">
            <span className="size-2 rounded-full bg-[#2dd4bf]" aria-hidden />
            {content.responseTime}
          </p>
          <h2 className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
            {content.title} <span className="block text-[#5eead4]">{content.titleAccent}</span>
          </h2>
          <p className="mt-5 max-w-md text-lg text-slate-300">{content.text}</p>
          <a
            href={`mailto:${content.email}`}
            className="mt-8 inline-flex items-center gap-3 text-slate-200 transition-colors hover:text-white"
          >
            <span className="flex size-10 items-center justify-center rounded-full border border-white/15">
              <Mail className="size-4 text-[#5eead4]" aria-hidden />
            </span>
            {content.email}
          </a>
        </div>

        <form onSubmit={onSubmit} className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              {content.fields.name}
              <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={inputClass} />
            </label>
            <label className={labelClass}>
              {content.fields.business}
              <input name="business" required minLength={2} maxLength={160} autoComplete="organization" className={inputClass} />
            </label>
            <label className={labelClass}>
              {content.fields.email}
              <input name="email" type="email" required maxLength={160} autoComplete="email" className={inputClass} />
            </label>
            <label className={labelClass}>
              {content.fields.phone}
              <input type="hidden" name="phone" value={phone} />
              <PhoneField
                value={phone}
                onChange={setPhone}
                required
                className="mt-1.5 h-12 rounded-xl border-white/10 bg-[#0b1527] text-white"
              />
            </label>
          </div>

          {/* Trampa para bots: oculta para las personas y los lectores. */}
          <div className="absolute left-[-9999px]" aria-hidden>
            <label>
              Sitio web
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <label className={cn(labelClass, "mt-4 block")}>
            {content.fields.interest}
            <select
              name="interest"
              value={interest}
              onChange={(e) => setInterest(e.target.value as LeadInterest)}
              className={inputClass}
            >
              {INTERESTS.map((value) => (
                <option key={value} value={value}>
                  {content.interests[value]}
                </option>
              ))}
            </select>
          </label>

          {plan || customPlan ? (
            <p className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-4 py-2.5 text-sm text-slate-200">
              <span>{plan ? `Plan: ${plan.name}` : "Plan a la medida"}</span>
              <button
                type="button"
                onClick={() => {
                  setPlan(null);
                  setCustomPlan(false);
                }}
                className="inline-flex size-8 items-center justify-center rounded-full hover:bg-white/10"
                aria-label="Quitar el plan elegido"
              >
                <X className="size-4" />
              </button>
            </p>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="submit" value="demo" disabled={status === "sending"} className={cn(btnPrimary, "disabled:opacity-60")}>
              {status === "sending" ? content.sending : content.ctaDemo}
            </button>
            <button
              type="submit"
              value="meeting"
              disabled={status === "sending"}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:opacity-60"
            >
              {content.ctaMeeting}
            </button>
          </div>

          <div aria-live="polite" className="mt-4 min-h-6 text-center text-sm">
            {status === "sent" ? (
              <p className="flex items-start justify-center gap-2 font-semibold text-emerald-300">
                <CheckCircle2 className="size-5 shrink-0" aria-hidden />
                {content.success}
              </p>
            ) : status === "error" ? (
              <p role="alert" className="font-semibold text-red-300">
                {content.error}
              </p>
            ) : (
              <p className="text-slate-400">
                {content.noSpam} {content.privacy}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
