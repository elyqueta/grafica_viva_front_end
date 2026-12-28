import { NextResponse } from 'next/server';

const API_BASE = process.env.API_PROXY_URL || process.env.NEXT_PUBLIC_API_URL || 'https://grafica-viva.onrender.com';
const SITE_API_KEY = process.env.SITE_API_KEY || process.env.API_SITE_KEY || '';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const upstream = await fetch(`${API_BASE}/api/v1/publico/orcamentos/consultar${url.search}`, {
    method: 'GET',
    headers: { 'x-api-key': SITE_API_KEY },
    cache: 'no-store',
  });
  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json' },
  });
}
