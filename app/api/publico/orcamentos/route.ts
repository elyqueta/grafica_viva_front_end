import { NextResponse } from 'next/server';

const API_BASE = process.env.API_PROXY_URL || process.env.NEXT_PUBLIC_API_URL || 'https://grafica-viva.onrender.com';
const SITE_API_KEY = process.env.SITE_API_KEY || process.env.API_SITE_KEY || '';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ code: 'PEDIDO_INVALIDO', message: 'Pedido inválido.' }, { status: 400 });
  }

  const idempotencyKey = req.headers.get('idempotency-key') || crypto.randomUUID();
  const upstream = await fetch(`${API_BASE}/api/v1/publico/orcamentos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': SITE_API_KEY,
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json' },
  });
}
