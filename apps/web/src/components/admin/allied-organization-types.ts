export type AlliedOrg = {
  id: string;
  name: string;
  status: string;
  referralCode: string | null;
  referralSlug: string | null;
  referralCommissionPercent: number | null;
  referralUrl: string | null;
  bankName: string | null;
  bankId: string | null;
  bankAccountType: string | null;
  bankAccountNumber: string | null;
  payoutBeneficiaryName: string | null;
  payoutBeneficiaryEmail: string | null;
  payoutLegalIdType: string | null;
  payoutLegalId: string | null;
  earnedPending: number;
  earnedDispersed: number;
  earnedTotal: number;
  pendingInvoiceCount: number;
  payoutReady: boolean;
  owner: { id: string; email: string; name: string };
  referralsCount: number;
};

export type WompiBank = { id: string; name: string; code?: string };

export type AlliedUpdateBody = {
  referralCommissionPercent?: number;
  regenerateCode?: boolean;
  bankName?: string;
  bankId?: string;
  bankAccountType?: string;
  bankAccountNumber?: string;
  payoutBeneficiaryName?: string;
  payoutBeneficiaryEmail?: string;
  payoutLegalIdType?: string;
  payoutLegalId?: string;
};

export const ALLIED_STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  pending: "Pendiente",
  suspended: "Suspendida",
};

export function formatAlliedCop(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}
