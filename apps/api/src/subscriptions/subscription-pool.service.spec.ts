import type { PrismaService } from '../prisma/prisma.service';
import { SubscriptionPoolService } from './subscription-pool.service';

const planDermatologico = {
  analysisProviderId: 1n,
  analysisProviderIds: ['1'],
  analysisLimit: 10,
  analysisLimits: {},
};

function crearServicio(recargados: number) {
  const reservas: { subscriptionId: bigint; allocated: number }[] = [];
  const db = {
    analysisProvider: {
      findMany: () => Promise.resolve([{ id: 1n, slug: 'skiniver' }]),
    },
    subscription: {
      findMany: () =>
        Promise.resolve(
          [1n, 2n].map((id) => ({
            id,
            plan: planDermatologico,
            poolAllocation: null,
          })),
        ),
    },
    subscriptionPoolAllocation: {
      findUnique: () => Promise.resolve(null),
      create: ({ data }: { data: (typeof reservas)[number] }) => {
        reservas.push(data);
        return Promise.resolve(data);
      },
    },
  };
  const servicio = new SubscriptionPoolService(db as unknown as PrismaService);
  jest
    .spyOn(servicio, 'getAnalisisDermaPiel360Available')
    .mockImplementation(() =>
      Promise.resolve(
        recargados - reservas.reduce((sum, r) => sum + r.allocated, 0),
      ),
    );
  return { servicio, db, reservas };
}

describe('syncActiveSubscriptionPools', () => {
  it('con la bolsa vacía no lanza: el admin debe poder abrir sus planes', async () => {
    const { servicio, reservas } = crearServicio(0);
    await expect(servicio.syncActiveSubscriptionPools()).resolves.toBe(0);
    expect(reservas).toHaveLength(0);
  });

  it('reserva las que alcanzan y salta las que no', async () => {
    const { servicio, reservas } = crearServicio(10);
    await expect(servicio.syncActiveSubscriptionPools()).resolves.toBe(1);
    expect(reservas.map((r) => r.subscriptionId)).toEqual([1n]);
  });

  it('un fallo de la base sí se propaga', async () => {
    const { servicio, db } = crearServicio(10);
    db.subscriptionPoolAllocation.create = () =>
      Promise.reject(new Error('conexión perdida'));
    await expect(servicio.syncActiveSubscriptionPools()).rejects.toThrow(
      'conexión perdida',
    );
  });
});
