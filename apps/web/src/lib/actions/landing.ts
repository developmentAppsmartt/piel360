"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

const ACCESS_COOKIE = "piel360_token";

/** La landing guarda los planes una hora en caché (`app/page.tsx`): sin esto,
 * un precio cambiado en el superadmin tardaba hasta 60 minutos en verse.
 * Solo regenera la página; el API ya validó que quien guardó es admin. */
export async function revalidateLandingAction(): Promise<void> {
  if (!(await cookies()).get(ACCESS_COOKIE)?.value) return;
  revalidatePath("/");
}
