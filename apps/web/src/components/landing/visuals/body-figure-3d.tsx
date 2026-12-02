"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import type { Gender } from "@/lib/body-model";
import { cn } from "@/lib/utils";
import { BodyMap } from "./body-map";

/** Mientras se bajan three.js y el modelo: un fondo que respira, no la
 * silueta vieja (el cliente pidió ver siempre la figura real). */
function Loading() {
  return <div className="size-full animate-pulse rounded-[inherit] bg-slate-400/10" aria-hidden />;
}

/** three.js y los modelos (1,3 MB) se bajan solo cuando la figura se ve. */
const BodyMap3DScene = dynamic(() => import("./body-map-3d-scene"), { ssr: false, loading: Loading });

/** Sin WebGL (o si el modelo no carga) queda la silueta SVG como respaldo. */
class WebGlFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <BodyMap className="size-full p-6" /> : this.props.children;
  }
}

/**
 * Una figura 3D del CRM (los mismos GLB que el selector del análisis) con
 * lesiones de muestra. La usan la tarjeta del servicio dermatológico y el
 * «Body Mapping» del módulo 2.
 */
export function BodyFigure3D({ gender, className }: { gender: Gender; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("size-full", className)}>
      {inView ? (
        <WebGlFallback>
          <BodyMap3DScene gender={gender} />
        </WebGlFallback>
      ) : (
        <Loading />
      )}
    </div>
  );
}
