'use client';

import { useEffect, useRef, useState } from 'react';
import { X, MapPin, Search } from 'lucide-react';

type Props = {
  valorInicial: string;
  onFechar: () => void;
  onGuardar: (valor: string) => void;
};

declare global {
  interface Window {
    L?: any;
  }
}

function parseLatLng(valor: string): { lat: number; lng: number } | null {
  const m = valor.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

async function geocodificar(query: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`, {
      headers: { 'Accept': 'application/json' },
    });
    const json = await res.json();
    const item = Array.isArray(json) ? json[0] : null;
    if (!item) return null;
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng };
  } catch {
    return null;
  }
}

export default function ModalMapaLocalizacao({ valorInicial, onFechar, onGuardar }: Props) {
  const [query, setQuery] = useState(valorInicial);
  const [selecionado, setSelecionado] = useState(valorInicial);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const mapaRef = useRef<HTMLDivElement | null>(null);
  const mapObjRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    let cancelado = false;

    function garantirLeaflet(): Promise<any> {
      if (window.L) return Promise.resolve(window.L);
      return new Promise((resolve, reject) => {
        const cssId = 'leaflet-css-cdn';
        if (!document.getElementById(cssId)) {
          const link = document.createElement('link');
          link.id = cssId;
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(link);
        }
        const scriptId = 'leaflet-js-cdn';
        const existente = document.getElementById(scriptId) as HTMLScriptElement | null;
        if (existente) {
          existente.addEventListener('load', () => resolve(window.L), { once: true });
          existente.addEventListener('error', () => reject(new Error('Falha ao carregar mapa')), { once: true });
          return;
        }
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.async = true;
        script.onload = () => resolve(window.L);
        script.onerror = () => reject(new Error('Falha ao carregar mapa'));
        document.body.appendChild(script);
      });
    }

    async function iniciar() {
      try {
        const L = await garantirLeaflet();
        if (cancelado || !mapaRef.current) return;
        if (mapObjRef.current) return;

        const inicial = parseLatLng(valorInicial) || { lat: -8.9147, lng: 13.1994 }; // Luanda fallback
        const map = L.map(mapaRef.current).setView([inicial.lat, inicial.lng], 14);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 19,
        }).addTo(map);
        const marker = L.marker([inicial.lat, inicial.lng]).addTo(map);
        mapObjRef.current = map;
        markerRef.current = marker;
        setSelecionado(`${inicial.lat.toFixed(6)}, ${inicial.lng.toFixed(6)}`);

        // se valor inicial for endereço, tenta geocodificar
        if (!parseLatLng(valorInicial) && valorInicial.trim()) {
          const pos = await geocodificar(valorInicial);
          if (pos && !cancelado) {
            marker.setLatLng([pos.lat, pos.lng]);
            map.setView([pos.lat, pos.lng], 15);
            setSelecionado(`${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`);
          }
        }

        map.on('click', (e: any) => {
          const lat = e.latlng.lat;
          const lng = e.latlng.lng;
          marker.setLatLng([lat, lng]);
          setSelecionado(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
          setErro(null);
        });

        setTimeout(() => map.invalidateSize(), 50);
        setACarregar(false);
      } catch (e) {
        if (!cancelado) {
          setErro('Não foi possível carregar o mapa.');
          setACarregar(false);
        }
      }
    }

    void iniciar();
    return () => {
      cancelado = true;
      try { mapObjRef.current?.remove(); } catch {}
      mapObjRef.current = null;
      markerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pesquisar() {
    const q = query.trim();
    if (!q) return;
    setErro(null);
    const coords = parseLatLng(q);
    const pos = coords || await geocodificar(q);
    if (!pos) {
      setErro('Não foi possível encontrar esta localização.');
      return;
    }
    const L = window.L;
    if (L && mapObjRef.current && markerRef.current) {
      markerRef.current.setLatLng([pos.lat, pos.lng]);
      mapObjRef.current.setView([pos.lat, pos.lng], 16);
    }
    setSelecionado(`${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`);
  }

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl overflow-hidden rounded-sm bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-black">Seleccionar localização no mapa</p>
            <p className="text-xs text-black/50">Clique no mapa ou pesquise um endereço/coordenadas.</p>
          </div>
          <button type="button" onClick={onFechar} className="cursor-pointer rounded-full p-2 text-black/50 hover:bg-black/5 hover:text-black" aria-label="Fechar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void pesquisar(); } }}
              placeholder="Endereço ou coordenadas (lat, lng)"
              className="w-full rounded-sm border border-black/15 px-3 py-2 text-sm outline-none focus:border-rose-400"
            />
            <button type="button" onClick={() => void pesquisar()} className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/85">
              <Search className="h-4 w-4" /> Pesquisar
            </button>
          </div>

          <div className="relative overflow-hidden rounded-sm border border-black/10 bg-stone-100">
            <div ref={mapaRef} className="h-[55vh] min-h-[320px] w-full" />
            {aCarregar && <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm text-black/55">A carregar mapa...</div>}
          </div>

          {erro && <p className="text-sm text-rose-600">{erro}</p>}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-black/55">
              <MapPin className="mr-1 inline h-3.5 w-3.5" />
              Seleccionado: <span className="font-medium text-black/80">{selecionado || '—'}</span>
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={onFechar} className="cursor-pointer rounded-full border border-black/15 px-4 py-2 text-sm font-medium text-black/70 hover:bg-black/5">Cancelar</button>
              <button type="button" onClick={() => onGuardar(selecionado || query.trim())} className="cursor-pointer rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">Usar esta localização</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
