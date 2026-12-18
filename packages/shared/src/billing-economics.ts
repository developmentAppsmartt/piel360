/** Economia de venta de plan: IVA, pasarela, gasto op. %, tokens API, comision aliada.
 *
 * Las claves van con el slug PUBLICO del proveedor: este modulo se descarga al
 * navegador y los nombres de los proveedores no pueden salir de aqui. El API
 * traduce al leer y escribir en la base, que si guarda los slugs internos. */

export type PlanApiCostLine = {
  units: number;
  /** Precio por unidad en la moneda del proveedor (EUR el dermatologico, USD
   * el estetico y el de fototipo). */
  unitPrice: number;
};

export type PlanApiCosts = {
  analisisdermapiel360?: PlanApiCostLine;
  analisispiel360?: PlanApiCostLine;
  fitzpatrick?: PlanApiCostLine;
};

export type BillingRates = {
  /** TRM efectiva USD→COP (mercado API + balance). */
  usdToCop: number;
  /** TRM efectiva EUR→COP (mercado API + balance). */
  eurToCop: number;
  /** COP por 1 USDT. Igual a la cotización USD de dolarapi. */
  usdtToCop: number;
  /** Valor de mercado desde dolarapi (máx. compra/venta/cierre). */
  usdMarket: number;
  eurMarket: number;
  /** Ajuste manual sumado al mercado. */
  usdBalance: number;
  eurBalance: number;
  /** % IVA por defecto (se aplica solo si el plan tiene ivaEnabled). */
  ivaPercentDefault: number;
  /** ISO de última actualización desde la API (si existe). */
  fxUpdatedAt: string | null;
};

export const DEFAULT_BILLING_RATES: BillingRates = {
  usdToCop: 3500,
  eurToCop: 3800,
  usdtToCop: 0,
  usdMarket: 3500,
  eurMarket: 3800,
  usdBalance: 0,
  eurBalance: 0,
  ivaPercentDefault: 19,
  fxUpdatedAt: null,
};

/** Unidades de bolsa consumidas por cada análisis. */
export const API_UNITS_PER_ANALYSIS = {
  analisisdermapiel360: 1,
  analisispiel360: 22,
  fitzpatrick: 10,
} as const;

export const BILLING_CONFIG_KEYS = {
  /** Mercado USD (dolarapi — máx. compra/venta/cierre). */
  usdToCop: 'usd_to_cop',
  /** Mercado EUR (dolarapi). */
  eurToCop: 'eur_to_cop',
  usdToCopBalance: 'usd_to_cop_balance',
  eurToCopBalance: 'eur_to_cop_balance',
  ivaPercentDefault: 'iva_percent_default',
  fxRatesUpdatedAt: 'fx_rates_updated_at',
} as const;

/** Máximo entre compra, venta y último cierre de dolarapi. */
export function pickHighestCotizacion(parts: {
  compra: number;
  venta: number;
  ultimoCierre: number;
}): number {
  return Math.max(
    Number(parts.compra) || 0,
    Number(parts.venta) || 0,
    Number(parts.ultimoCierre) || 0,
  );
}

/** Precio del plan en COP convertido a USDT con la tasa guardada. */
export function copToUsdt(cop: number, usdtToCop: number): number | null {
  if (!Number.isFinite(cop) || cop < 0) return null;
  if (!Number.isFinite(usdtToCop) || usdtToCop <= 0) return null;
  return Math.round((cop / usdtToCop) * 100) / 100;
}

export function resolveEffectiveFxRate(
  market: number,
  balance: number,
): number {
  const m = Number.isFinite(market) && market >= 0 ? market : 0;
  const b = Number.isFinite(balance) ? balance : 0;
  return Math.round((m + b) * 100) / 100;
}

export function resolveApiUnitsForPlan(input: {
  selectedSlugs: string[];
  planType: 'individual' | 'business';
  analysisLimit: number;
  analisisDermaPiel360Limit: number;
  aestheticLimit: number;
}): {
  analisisDermaPiel360Units: number;
  analisisPiel360Units: number;
  fitzpatrickUnits: number;
  analisisDermaPiel360Analyses: number;
  analisisPiel360Analyses: number;
  fitzpatrickAnalyses: number;
} {
  const has = (slug: string) => input.selectedSlugs.includes(slug);
  const analisisDermaPiel360Analyses =
    has('analisisdermapiel360')
      ? input.planType === 'individual'
        ? Math.max(0, input.analysisLimit)
        : Math.max(0, input.analisisDermaPiel360Limit)
      : 0;
  const aestheticAnalyses =
    has('analisispiel360') || has('fitzpatrick')
      ? input.planType === 'individual'
        ? Math.max(0, input.analysisLimit)
        : Math.max(0, input.aestheticLimit)
      : 0;
  const analisisPiel360Analyses = has('analisispiel360') ? aestheticAnalyses : 0;
  const fitzpatrickAnalyses = has('fitzpatrick') ? aestheticAnalyses : 0;

  return {
    analisisDermaPiel360Analyses,
    analisisPiel360Analyses,
    fitzpatrickAnalyses,
    analisisDermaPiel360Units:
      analisisDermaPiel360Analyses * API_UNITS_PER_ANALYSIS.analisisdermapiel360,
    analisisPiel360Units:
      analisisPiel360Analyses * API_UNITS_PER_ANALYSIS.analisispiel360,
    fitzpatrickUnits:
      fitzpatrickAnalyses * API_UNITS_PER_ANALYSIS.fitzpatrick,
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function lineCost(
  line: PlanApiCostLine | undefined,
  rate: number,
): number {
  if (!line) return 0;
  const units = Number(line.units) || 0;
  const unitPrice = Number(line.unitPrice) || 0;
  if (units <= 0 || unitPrice <= 0 || rate <= 0) return 0;
  return units * unitPrice * rate;
}

/** Tokens COP = Σ (unidades × valor/unidad × TRM). */
export function computeApiTokenCostCop(
  apiCosts: PlanApiCosts | null | undefined,
  rates: Pick<BillingRates, 'usdToCop' | 'eurToCop'>,
): number {
  if (!apiCosts || typeof apiCosts !== 'object') return 0;
  const total =
    lineCost(apiCosts.analisisdermapiel360, rates.eurToCop) +
    lineCost(apiCosts.analisispiel360, rates.usdToCop) +
    lineCost(apiCosts.fitzpatrick, rates.usdToCop);
  return roundMoney(total);
}

export function parsePlanApiCosts(raw: unknown): PlanApiCosts {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const src = raw as Record<string, unknown>;
  const out: PlanApiCosts = {};
  for (const key of [
    'analisisdermapiel360',
    'analisispiel360',
    'fitzpatrick',
  ] as const) {
    const row = src[key];
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    const r = row as Record<string, unknown>;
    out[key] = {
      units: Math.max(0, Number(r.units) || 0),
      unitPrice: Math.max(0, Number(r.unitPrice) || 0),
    };
  }
  return out;
}

export type SaleEconomicsInput = {
  planPrice: number;
  ivaEnabled: boolean;
  ivaPercent: number;
  gatewayFeePercent: number;
  /** Tarifa fija COP por transacción (Wompi). */
  gatewayFeeFixed?: number;
  /** IVA % sobre (bruto×% + fijo) de la pasarela. */
  gatewayFeeIvaPercent?: number;
  /** Preferido: % sobre neto tras pasarela. */
  operationalCostPercent: number;
  /** Legacy: solo si percent es 0. */
  operationalCostFixed?: number;
  apiTokenCostCop: number;
  alliedCommissionPercent?: number | null;
};

export type SaleEconomicsResult = {
  planBaseAmount: number;
  ivaPercent: number;
  ivaAmount: number;
  grossAmount: number;
  gatewayFeePercent: number;
  gatewayFeeFixed: number;
  gatewayFeeIvaPercent: number;
  gatewayFeeAmount: number;
  netAfterGateway: number;
  operationalCostPercent: number;
  operationalCostAmount: number;
  apiTokenCostAmount: number;
  commissionBaseAmount: number;
  alliedCommissionPercent: number | null;
  alliedCommissionAmount: number;
  platformNetAmount: number;
  isReferredSale: boolean;
};

/**
 * Cobro cliente = precio × (1 + IVA%) si IVA activo.
 * Wompi = ((cobro × %) + fijo) × (1 + IVA comisión%).
 * El IVA del plan va a la DIAN: no es ingreso. Ingreso tras Wompi =
 * precio base − comisión Wompi. Luego − gastoOp% − tokens = base comisión
 * → aliada % + bolsa. Tokens no cambian con el IVA del plan.
 */
export function computeSaleEconomics(
  input: SaleEconomicsInput,
): SaleEconomicsResult {
  const planBaseAmount = roundMoney(Math.max(0, Number(input.planPrice) || 0));
  const ivaPercent =
    input.ivaEnabled && input.ivaPercent > 0
      ? roundMoney(Number(input.ivaPercent))
      : 0;
  const ivaAmount = roundMoney((planBaseAmount * ivaPercent) / 100);
  const grossAmount = roundMoney(planBaseAmount + ivaAmount);

  const gatewayFeePercent = roundMoney(
    Math.max(0, Number(input.gatewayFeePercent) || 0),
  );
  const gatewayFeeFixed = roundMoney(
    Math.max(0, Number(input.gatewayFeeFixed) || 0),
  );
  const gatewayFeeIvaPercent = roundMoney(
    Math.max(0, Number(input.gatewayFeeIvaPercent) || 0),
  );
  // Sin redondear el subtotal: ((cobro×%)+fijo)×(1+IVA%) y redondeo al final
  // (si no, Essencial queda en .87 en vez de .86).
  const feeBeforeIva =
    (grossAmount * gatewayFeePercent) / 100 + gatewayFeeFixed;
  const gatewayFeeAmount = roundMoney(
    feeBeforeIva * (1 + gatewayFeeIvaPercent / 100),
  );
  // Base operativa sin IVA del plan: ese 19 % no entra a caja de Piel 360.
  const netAfterGateway = roundMoney(
    Math.max(0, planBaseAmount - gatewayFeeAmount),
  );

  const opPercent = roundMoney(
    Math.max(0, Number(input.operationalCostPercent) || 0),
  );
  let operationalCostAmount = 0;
  if (opPercent > 0) {
    operationalCostAmount = roundMoney((netAfterGateway * opPercent) / 100);
  } else if ((input.operationalCostFixed ?? 0) > 0) {
    operationalCostAmount = roundMoney(
      Math.min(Number(input.operationalCostFixed), netAfterGateway),
    );
  }

  const apiTokenCostAmount = roundMoney(
    Math.max(0, Number(input.apiTokenCostCop) || 0),
  );

  const afterOp = roundMoney(Math.max(0, netAfterGateway - operationalCostAmount));
  const commissionBaseAmount = roundMoney(
    Math.max(0, afterOp - apiTokenCostAmount),
  );

  const alliedPercent =
    input.alliedCommissionPercent != null &&
    Number(input.alliedCommissionPercent) > 0
      ? roundMoney(Number(input.alliedCommissionPercent))
      : null;
  const isReferredSale = alliedPercent != null;
  const alliedCommissionAmount = isReferredSale
    ? roundMoney((commissionBaseAmount * (alliedPercent as number)) / 100)
    : 0;
  const platformNetAmount = roundMoney(
    commissionBaseAmount - alliedCommissionAmount,
  );

  return {
    planBaseAmount,
    ivaPercent,
    ivaAmount,
    grossAmount,
    gatewayFeePercent,
    gatewayFeeFixed,
    gatewayFeeIvaPercent,
    gatewayFeeAmount,
    netAfterGateway,
    operationalCostPercent: opPercent,
    operationalCostAmount,
    apiTokenCostAmount,
    commissionBaseAmount,
    alliedCommissionPercent: alliedPercent,
    alliedCommissionAmount,
    platformNetAmount,
    isReferredSale,
  };
}

/** Precio a cobrar al cliente (centavos Wompi = × 100). */
export function computeCheckoutGrossCop(
  planPrice: number,
  ivaEnabled: boolean,
  ivaPercent: number,
): number {
  return computeSaleEconomics({
    planPrice,
    ivaEnabled,
    ivaPercent,
    gatewayFeePercent: 0,
    operationalCostPercent: 0,
    apiTokenCostCop: 0,
  }).grossAmount;
}

/** Precio público del plan (con IVA si aplica). */
export function planCustomerPrice(
  planPrice: number,
  ivaEnabled: boolean,
  ivaPercent: number,
): number {
  return computeCheckoutGrossCop(planPrice, ivaEnabled, ivaPercent);
}

/** Si el UI muestra el bruto con IVA, recupera la base guardada en BD. */
export function stripIvaFromGross(
  grossPrice: number,
  ivaPercent: number,
): number {
  const gross = roundMoney(Math.max(0, Number(grossPrice) || 0));
  const pct = Number(ivaPercent) || 0;
  if (pct <= 0) return gross;
  return roundMoney(gross / (1 + pct / 100));
}
