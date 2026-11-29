import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { BillingService } from './billing.service';

/**
 * Aliadas sin % y facturas «venta común» de referidos: al arrancar se
 * completa la liquidación (default 10%). Idempotente.
 */
@Injectable()
export class AlliedCommissionBackfill implements OnApplicationBootstrap {
  private readonly logger = new Logger(AlliedCommissionBackfill.name);

  constructor(private readonly billing: BillingService) {}

  onApplicationBootstrap(): void {
    void this.billing
      .repairMissingAlliedCommissions()
      .then(({ orgsUpdated, invoicesUpdated }) => {
        if (orgsUpdated === 0 && invoicesUpdated === 0) return;
        this.logger.log(
          `Comisión aliada: ${orgsUpdated} org(s) con % por defecto, ${invoicesUpdated} factura(s) liquidada(s)`,
        );
      })
      .catch((error) =>
        this.logger.error('Relleno de comisión aliada falló', error),
      );
  }
}
