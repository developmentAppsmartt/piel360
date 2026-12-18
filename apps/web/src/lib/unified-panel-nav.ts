import { adminNav } from "@/app/admin/(panel)/nav-config";
import { doctorNav } from "@/app/doctor/(panel)/nav-config";
import {
  filterNavByFeatures,
  type NavFeatures,
  type NavItem,
} from "@/components/layout/nav-items";

const CLINICAL_HOME = "/doctor/home";

function isClinicalNavItem(item: NavItem): boolean {
  return (
    item.href.startsWith("/doctor") ||
    (item.permissionsAny?.some((permission) => permission.startsWith("clinical.")) ??
      false)
  );
}

/**
 * Menú unificado: muestra todos los módulos (admin + clínico) que el rol tenga
 * asignados, sin depender del panel (/admin vs /doctor).
 */
export function buildUnifiedPanelNav(features: NavFeatures): NavItem[] {
  const clinical = filterNavByFeatures(doctorNav, features, {
    verificationGate: true,
  });
  const admin = filterNavByFeatures(adminNav, features, {
    verificationGate: false,
  });

  // El superadmin entra a /admin (ver homeForUser): su menú empieza por el
  // panel de control, y el «Inicio» clínico sobra porque no es profesional
  // (ahí solo vería el aviso de cuenta en verificación).
  const ordered =
    features.role === "superadmin"
      ? [...admin, ...clinical.filter((item) => item.href !== CLINICAL_HOME)]
      : [...clinical, ...admin];

  const merged: NavItem[] = [];
  const seen = new Set<string>();

  for (const item of ordered) {
    const permissionKey =
      item.permissionsAny?.[0] ?? `${item.href}::${item.label}`;
    if (seen.has(permissionKey)) continue;
    seen.add(permissionKey);
    merged.push(item);
  }

  return merged;
}

export function navItemScope(item: NavItem): "clinical" | "admin" {
  return isClinicalNavItem(item) ? "clinical" : "admin";
}
