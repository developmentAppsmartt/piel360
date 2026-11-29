/**
 * Pruebas locales del flujo prebolsa + ventas referidas (empresa aliada).
 * Uso: node scripts/test-prebolsa-referidos.mjs
 */
import { createHash, createDecipheriv } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import argon2 from 'argon2';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const env = fs.readFileSync(path.join(root, 'apps/api/.env'), 'utf8');
const DATABASE_URL = /DATABASE_URL="([^"]+)"/.exec(env)[1];
const ENCRYPTION_KEY = /ENCRYPTION_KEY="([^"]+)"/.exec(env)[1];
const API = 'http://localhost:3000/api';
const WEBHOOK = 'http://localhost:3000/webhooks/wompi';

const PASS = '123456789';
const PLAN_PREBOLSA = '6'; // Estético — bolsa 0 → prebolsa
const REF_CODE = 'ALI-61A33D91';

const results = [];

function ok(name, detail) {
  results.push({ name, pass: true, detail });
  console.log(`✅ ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(name, detail) {
  results.push({ name, pass: false, detail });
  console.error(`❌ ${name} — ${detail}`);
}

async function api(method, url, { token, body, rawUrl } = {}) {
  const res = await fetch(rawUrl ?? `${API}${url}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

function decrypt(payload) {
  const key = createHash('sha256').update(ENCRYPTION_KEY).digest();
  const [ivHex, tagHex, dataHex] = payload.split(':');
  const decipher = createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivHex, 'hex'),
  );
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]).toString('utf8');
}

function webhookChecksum(txId, status, amount, timestamp, secret) {
  return createHash('sha256')
    .update(`${txId}${status}${amount}${timestamp}${secret}`)
    .digest('hex');
}

async function login(email) {
  const { status, data } = await api('POST', '/auth/login', {
    body: { email, password: PASS },
  });
  if (status !== 200 || !data?.accessToken) {
    throw new Error(`Login ${email} falló (${status}): ${JSON.stringify(data)}`);
  }
  return data.accessToken;
}

async function checkoutAndApprove(token, planId, label) {
  const checkout = await api('POST', '/payments/wompi/checkout', {
    token,
    body: { planId },
  });
  if (checkout.status !== 201 && checkout.status !== 200) {
    throw new Error(
      `${label} checkout ${checkout.status}: ${JSON.stringify(checkout.data)}`,
    );
  }
  const { reference, amount, subscriptionId } = checkout.data;
  const txId = `tx-test-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const wh = await api('POST', '', {
    rawUrl: WEBHOOK,
    body: {
      event: 'transaction.updated',
      data: {
        transaction: {
          id: txId,
          status: 'APPROVED',
          amount_in_cents: amount,
          reference,
        },
      },
      signature: {
        checksum: webhookChecksum(
          txId,
          'APPROVED',
          amount,
          timestamp,
          webhookSecret,
        ),
        properties: [
          'transaction.id',
          'transaction.status',
          'transaction.amount_in_cents',
        ],
      },
      timestamp,
    },
  });
  if (wh.status !== 200) {
    throw new Error(
      `${label} webhook ${wh.status}: ${JSON.stringify(wh.data)}`,
    );
  }
  return { reference, amount, subscriptionId, txId };
}

let webhookSecret;
let pool;

async function main() {
  pool = new pg.Pool({ connectionString: DATABASE_URL });

  // Contraseña aliada (+ referidos de prueba para poder comprar)
  const hash = await argon2.hash(PASS);
  for (const email of [
    'aliada@gmail.com',
    'aliado1@gmail.com',
    'aliado2@gmial.com',
  ]) {
    await pool.query(`update users set password=$1 where email=$2`, [
      hash,
      email,
    ]);
  }
  // aliado2 estaba pending y no podría comprar en algunos flujos
  await pool.query(
    `update doctors set verification_status='active'
     where user_id = (select id from users where email=$1)`,
    ['aliado2@gmial.com'],
  );

  const enc = (
    await pool.query(
      `select webhook_secret from gateway_configs where is_active=true and gateway_name='wompi' limit 1`,
    )
  ).rows[0];
  webhookSecret = decrypt(enc.webhook_secret);

  const doctorToken = await login('doctorprueba@gmail.com');
  const adminToken = await login('admin@piel360.local');
  const aliadaToken = await login('aliada@gmail.com');
  ok('Prep: logins', 'doctorprueba, admin, aliada');

  // ——— 4 pruebas prebolsa ———

  // 1) Checkout crea suscripción pending
  const co1 = await api('POST', '/payments/wompi/checkout', {
    token: doctorToken,
    body: { planId: PLAN_PREBOLSA },
  });
  if (
    (co1.status === 201 || co1.status === 200) &&
    co1.data?.subscriptionId &&
    co1.data?.reference
  ) {
    const row = (
      await pool.query(
        `select status, awaiting_pool from subscriptions where id=$1`,
        [co1.data.subscriptionId],
      )
    ).rows[0];
    if (row?.status === 'pending' && row.awaiting_pool === false) {
      ok(
        'Test 1 — checkout prebolsa',
        `sub ${co1.data.subscriptionId} pending`,
      );
    } else {
      fail('Test 1 — checkout prebolsa', JSON.stringify(row));
    }
  } else {
    fail('Test 1 — checkout prebolsa', `${co1.status} ${JSON.stringify(co1.data)}`);
  }

  // 2) Webhook APPROVED con bolsa corta → awaitingPool + factura
  const txId = `tx-prebolsa-${Date.now()}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const wh1 = await api('POST', '', {
    rawUrl: WEBHOOK,
    body: {
      event: 'transaction.updated',
      data: {
        transaction: {
          id: txId,
          status: 'APPROVED',
          amount_in_cents: co1.data.amount,
          reference: co1.data.reference,
        },
      },
      signature: {
        checksum: webhookChecksum(
          txId,
          'APPROVED',
          co1.data.amount,
          timestamp,
          webhookSecret,
        ),
        properties: [],
      },
      timestamp,
    },
  });
  const after = (
    await pool.query(
      `select status, awaiting_pool, wompi_transaction_id from subscriptions where id=$1`,
      [co1.data.subscriptionId],
    )
  ).rows[0];
  const inv = (
    await pool.query(
      `select id, is_referred_sale, allied_commission_amount, plan_id
       from subscription_invoices where subscription_id=$1`,
      [co1.data.subscriptionId],
    )
  ).rows[0];
  if (
    wh1.status === 200 &&
    after?.status === 'pending' &&
    after?.awaiting_pool === true &&
    inv
  ) {
    ok(
      'Test 2 — pago → prebolsa + factura',
      `awaitingPool, invoice ${inv.id}`,
    );
  } else {
    fail(
      'Test 2 — pago → prebolsa + factura',
      `wh=${wh1.status} sub=${JSON.stringify(after)} inv=${JSON.stringify(inv)} whBody=${JSON.stringify(wh1.data)}`,
    );
  }

  // 3) Admin ve la prebolsa / profesional la ve en /me/subscriptions
  const mine = await api('GET', '/me/subscriptions', { token: doctorToken });
  const listed = (mine.data ?? []).find(
    (s) => String(s.id) === String(co1.data.subscriptionId),
  );
  const prebolsa = await api('GET', '/admin/bolsa-unidades/prebolsa', {
    token: adminToken,
  });
  const inAdmin = (prebolsa.data?.items ?? []).some(
    (i) => String(i.id) === String(co1.data.subscriptionId),
  );
  if (listed?.awaitingPool === true && inAdmin) {
    ok(
      'Test 3 — visible en panel y admin prebolsa',
      `items admin=${prebolsa.data?.items?.length ?? 0}`,
    );
  } else {
    fail(
      'Test 3 — visible en panel y admin prebolsa',
      `mine=${JSON.stringify(listed)} inAdmin=${inAdmin} adminStatus=${prebolsa.status}`,
    );
  }

  // 4) Sin créditos: activar prebolsa debe fallar; segunda compra también entra a prebolsa
  const act = await api(
    'POST',
    `/admin/bolsa-unidades/prebolsa/${co1.data.subscriptionId}/activate`,
    { token: adminToken },
  );
  const stillHeld = (
    await pool.query(
      `select status, awaiting_pool from subscriptions where id=$1`,
      [co1.data.subscriptionId],
    )
  ).rows[0];
  let secondOk = false;
  try {
    const paid2 = await checkoutAndApprove(
      doctorToken,
      PLAN_PREBOLSA,
      'segunda compra',
    );
    const row2 = (
      await pool.query(
        `select status, awaiting_pool from subscriptions where id=$1`,
        [paid2.subscriptionId],
      )
    ).rows[0];
    secondOk = row2?.status === 'pending' && row2?.awaiting_pool === true;
  } catch (e) {
    fail('Test 4 — segunda prebolsa', e.message);
  }
  if (
    act.status >= 400 &&
    stillHeld?.awaiting_pool === true &&
    secondOk
  ) {
    ok(
      'Test 4 — sin créditos no activa + 2ª compra a prebolsa',
      `activate=${act.status}`,
    );
  } else if (!results.some((r) => r.name.startsWith('Test 4') && !r.pass)) {
    fail(
      'Test 4 — sin créditos no activa + 2ª compra a prebolsa',
      `activate=${act.status} body=${JSON.stringify(act.data)} held=${JSON.stringify(stillHeld)} secondOk=${secondOk}`,
    );
  }

  // ——— 2 ventas aliadas referidas ———
  const aliado1 = await login('aliado1@gmail.com');
  const aliado2 = await login('aliado2@gmial.com');

  // Confirmar que siguen ligados al código
  const refCheck = await pool.query(
    `select u.email, r.code, o.referral_commission_percent
     from referrals r
     join users u on u.id = r.referred_user_id
     join organizations o on o.id = r.organization_id
     where u.email = any($1::text[])`,
    [['aliado1@gmail.com', 'aliado2@gmial.com']],
  );
  if (
    refCheck.rows.length === 2 &&
    refCheck.rows.every((r) => r.code === REF_CODE)
  ) {
    ok('Prep: referidos con código', REF_CODE);
  } else {
    fail('Prep: referidos con código', JSON.stringify(refCheck.rows));
  }

  const sale1 = await checkoutAndApprove(aliado1, PLAN_PREBOLSA, 'venta aliada 1');
  const sale2 = await checkoutAndApprove(aliado2, PLAN_PREBOLSA, 'venta aliada 2');

  const inv1 = (
    await pool.query(
      `select is_referred_sale, allied_commission_percent, allied_commission_amount,
              organization_id, commission_base_amount, usd_rate_snapshot, plan_id
       from subscription_invoices where subscription_id=$1`,
      [sale1.subscriptionId],
    )
  ).rows[0];
  const inv2 = (
    await pool.query(
      `select is_referred_sale, allied_commission_percent, allied_commission_amount,
              organization_id, commission_base_amount, usd_rate_snapshot, plan_id
       from subscription_invoices where subscription_id=$1`,
      [sale2.subscriptionId],
    )
  ).rows[0];

  const sale1Ok =
    inv1?.is_referred_sale === true &&
    Number(inv1.allied_commission_percent) > 0 &&
    Number(inv1.allied_commission_amount) > 0;
  const sale2Ok =
    inv2?.is_referred_sale === true &&
    Number(inv2.allied_commission_percent) > 0 &&
    Number(inv2.allied_commission_amount) > 0;

  if (sale1Ok) {
    ok(
      'Venta aliada 1 (aliado1)',
      `${inv1.allied_commission_percent}% → $${inv1.allied_commission_amount}`,
    );
  } else {
    fail('Venta aliada 1 (aliado1)', JSON.stringify(inv1));
  }
  if (sale2Ok) {
    ok(
      'Venta aliada 2 (aliado2)',
      `${inv2.allied_commission_percent}% → $${inv2.allied_commission_amount}`,
    );
  } else {
    fail('Venta aliada 2 (aliado2)', JSON.stringify(inv2));
  }

  // Reporte referidos (aliada + admin) debe mostrar plan / % / COP / USD
  const reportAliada = await api('GET', '/organizations/me/referrals', {
    token: aliadaToken,
  });
  const reportAdmin = await api('GET', '/admin/referrals', {
    token: adminToken,
  });
  const withPlan = (reportAliada.data ?? []).filter(
    (r) =>
      r.planName &&
      r.commissionPercent != null &&
      r.commissionValue > 0 &&
      r.commissionValueUsd != null,
  );
  if (
    reportAliada.status === 200 &&
    reportAdmin.status === 200 &&
    withPlan.length >= 2
  ) {
    ok(
      'Reporte referidos con plan/%/COP/USD',
      `${withPlan.length} filas con comisión (aliada); admin ${reportAdmin.data?.length ?? 0}`,
    );
  } else {
    fail(
      'Reporte referidos con plan/%/COP/USD',
      `aliada=${reportAliada.status} conPlan=${withPlan.length} sample=${JSON.stringify((reportAliada.data ?? []).slice(0, 2))} admin=${reportAdmin.status}`,
    );
  }

  console.log('\n——— Resumen ———');
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  console.log(`${passed} ok / ${failed} fallaron de ${results.length}`);
  if (failed > 0) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool?.end();
  });
