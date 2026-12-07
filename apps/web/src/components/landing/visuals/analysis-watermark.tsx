import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * «Análisis realizado por PIEL360 AI» sobre los visuales de análisis. La marca
 * es blanca: `dark` la deja así (foto o fondo oscuro) y `light` la oscurece
 * para que se lea en gris sobre fondo claro. Va posicionada por quien la usa.
 */
export function AnalysisWatermark({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Image
      src="/landing/marca-agua-analisis.png"
      alt=""
      aria-hidden
      width={2148}
      height={732}
      sizes="200px"
      className={cn(
        "pointer-events-none h-auto select-none",
        tone === "dark" ? "opacity-85" : "opacity-25 brightness-0",
        className,
      )}
    />
  );
}
