import { BadRequestException, Injectable } from '@nestjs/common';
import {
  DEFAULT_ANALISIS_PIEL360_SCORE_CONFIG,
  sanitizeAnalisisPiel360ScoreConfig,
  type AnalisisPiel360ScoreConfig,
} from '@piel360/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtPayload } from '../auth/types';
import { BrandingService } from './branding.service';

@Injectable()
export class ScoreConfigService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly branding: BrandingService,
  ) {}

  async getOwn(user: JwtPayload): Promise<AnalisisPiel360ScoreConfig> {
    await this.branding.assertCanManage(user);
    return this.read(BigInt(user.sub));
  }

  async update(
    user: JwtPayload,
    body: unknown,
  ): Promise<AnalisisPiel360ScoreConfig> {
    await this.branding.assertCanManage(user);
    let config: AnalisisPiel360ScoreConfig;
    try {
      config = sanitizeAnalisisPiel360ScoreConfig(body);
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Configuración inválida',
      );
    }
    const userId = BigInt(user.sub);
    const { metrics, ...descriptiveTexts } = config;
    const data = {
      metrics: metrics as Prisma.InputJsonValue,
      descriptiveTexts: descriptiveTexts as Prisma.InputJsonValue,
    };
    await this.prisma.accountScoreConfig.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
    return config;
  }

  /** La que aplica al usuario: la suya, la de su empresa o la de su profesional. */
  async getEffective(userId: string): Promise<AnalisisPiel360ScoreConfig> {
    const ownerId = await this.branding.resolveOwnerUserId(BigInt(userId));
    if (!ownerId) return DEFAULT_ANALISIS_PIEL360_SCORE_CONFIG;
    return this.read(ownerId);
  }

  private async read(userId: bigint): Promise<AnalisisPiel360ScoreConfig> {
    const row = await this.prisma.accountScoreConfig.findUnique({
      where: { userId },
    });
    if (!row) return DEFAULT_ANALISIS_PIEL360_SCORE_CONFIG;
    try {
      return sanitizeAnalisisPiel360ScoreConfig({
        ...(row.descriptiveTexts as object),
        metrics: row.metrics,
      });
    } catch {
      // Un rango inválido en una sola métrica no debe borrar textos
      // personalizados del resto (Arrugas › Frente, etc.).
      return this.readSalvaging(row.metrics);
    }
  }

  /** Intenta recuperar métrica a métrica si el sanitize completo falla. */
  private readSalvaging(raw: unknown): AnalisisPiel360ScoreConfig {
    const metricsIn =
      raw && typeof raw === 'object' && !Array.isArray(raw)
        ? (raw as Record<string, unknown>)
        : {};
    const metrics: AnalisisPiel360ScoreConfig['metrics'] = {};
    for (const [key, value] of Object.entries(metricsIn)) {
      try {
        const one = sanitizeAnalisisPiel360ScoreConfig({
          metrics: { [key]: value },
        });
        Object.assign(metrics, one.metrics);
      } catch {
        // Se omite solo la clave rota.
      }
    }
    return Object.keys(metrics).length
      ? { metrics }
      : DEFAULT_ANALISIS_PIEL360_SCORE_CONFIG;
  }
}
