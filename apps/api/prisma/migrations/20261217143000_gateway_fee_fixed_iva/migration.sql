-- Tarifa Wompi: % + fijo + IVA sobre la comisión (Plan Avanzado).
ALTER TABLE "gateway_configs"
  ADD COLUMN IF NOT EXISTS "fee_fixed" DECIMAL(12, 2) NOT NULL DEFAULT 700,
  ADD COLUMN IF NOT EXISTS "fee_iva_percent" DECIMAL(5, 2) NOT NULL DEFAULT 19;
