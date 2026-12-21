import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

const ENVIRONMENTS = ['sandbox', 'production'] as const;

export class CreateGatewayConfigDto {
  @IsOptional()
  @IsString()
  gatewayName?: string;

  @IsIn(ENVIRONMENTS)
  environment!: (typeof ENVIRONMENTS)[number];

  @IsString()
  publicKey!: string;

  @IsOptional()
  @IsString()
  privateKey?: string;

  @IsOptional()
  @IsString()
  integritySecret?: string;

  @IsOptional()
  @IsString()
  webhookSecret?: string;

  /** % comisión de la pasarela (p. ej. Wompi 2.65). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  feePercent?: number;

  /** Tarifa fija COP por transacción (p. ej. Wompi $700). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  feeFixed?: number;

  /** IVA % sobre (bruto×% + fijo) de la pasarela. */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  feeIvaPercent?: number;

  /** Gasto operativo fijo en COP (legacy; preferir %). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  operationalCostFixed?: number;

  /** Gasto operativo % sobre neto tras pasarela. */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  operationalCostPercent?: number;

  @IsOptional()
  @IsString()
  payoutApiKey?: string;

  @IsOptional()
  @IsString()
  payoutUserPrincipalId?: string;

  @IsOptional()
  @IsString()
  payoutAccountId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
