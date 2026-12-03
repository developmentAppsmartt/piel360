"use client";

import Image from "next/image";
import { Info, Microscope, ScanFace, Sun } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const ABOUT_FEATURES = [
  { icon: Microscope, label: "Dermatológico" },
  { icon: ScanFace, label: "Estético" },
  { icon: Sun, label: "Fototipo" },
] as const;

/** Ítem de sidebar que abre un modal informativo en vez de navegar. */
export function AboutNavItem({ collapsed }: { collapsed: boolean }) {
  return (
    <Dialog>
      <DialogTrigger
        title={collapsed ? "Acerca de" : undefined}
        aria-label="Acerca de"
        className={cn(
          "flex min-h-11 w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold tracking-tight text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          collapsed && "relative mx-auto size-10 min-h-10 justify-center px-0",
        )}
      >
        <span className="flex size-5 shrink-0 items-center justify-center">
          <Info className="size-5" />
        </span>
        {!collapsed ? <span className="flex-1 truncate text-left">Acerca de</span> : null}
      </DialogTrigger>
      <AboutDialogContent />
    </Dialog>
  );
}

/** El contenido del modal «Acerca de»: lo abren el menú lateral y el menú
 * del encabezado. Va dentro de un `<Dialog>`. */
export function AboutDialogContent() {
  return (
  <DialogContent className="max-w-md gap-0 overflow-hidden p-0 sm:max-w-md">
    <div className="border-b border-border px-5 py-4">
      <DialogTitle>Acerca de</DialogTitle>
    </div>
    <div className="space-y-5 px-5 py-5">
      <div className="flex flex-col items-center gap-2">
        <Image
          src="/logo-piel360.png"
          alt="Piel360"
          width={575}
          height={210}
          className="h-auto w-44"
        />
        <p className="text-center text-[11px] font-semibold tracking-wide text-sky-800 uppercase">
          Tecnología · Análisis inteligente · Cuidado personalizado
        </p>
      </div>
      <div className="space-y-1 text-center">
        <p className="text-2xl font-extrabold tracking-tight text-sky-950">
          Lo que no se mide
        </p>
        <p className="text-2xl font-extrabold tracking-tight text-primary">
          no se mejora.
        </p>
      </div>
      <p className="text-sm leading-relaxed text-center text-foreground">
        Mide cada procedimiento, sigue a tus pacientes a distancia, reduce la
        incertidumbre clínica y demuestra resultados, con apoyo asistido por
        inteligencia artificial.
      </p>
      <div className="grid grid-cols-3 gap-3">
        {ABOUT_FEATURES.map((feature) => (
          <div
            key={feature.label}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-sky-100 bg-white px-2 py-3 text-center"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
              <feature.icon className="size-5" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-900">
              {feature.label}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-center">
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          Versión 1.0.0
        </span>
      </div>
    </div>
  </DialogContent>
  );
}
