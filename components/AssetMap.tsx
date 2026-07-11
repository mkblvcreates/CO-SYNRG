'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CivicResource } from '@/lib/resources';

const MARKET_CENTERS: Record<string, [number, number]> = {
  'wichita-ks': [37.6872, -97.3301],
  'kansas-city-mo-ks': [39.0997, -94.5786],
  'atlanta-ga': [33.749, -84.388],
  'dallas-tx': [32.7767, -96.797],
  'houston-tx': [29.7604, -95.3698],
};

const MARKET_LABELS: Record<string, string> = {
  'wichita-ks': 'Wichita, KS',
  'kansas-city-mo-ks': 'Kansas City, MO/KS',
  'atlanta-ga': 'Atlanta, GA',
  'dallas-tx': 'Dallas, TX',
  'houston-tx': 'Houston, TX',
};

// Approximate lat/lng for each city — used when records lack coordinates.
const CITY_FALLBACK: Record<string, [number, number]> = MARKET_CENTERS;

export function AssetMap() {
  const [resources, setResources] = useState<CivicResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [market, setMarket] = useState<string>('wichita-ks');
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerLayer = useRef<any>(null);
  const LRef = useRef<any>(null);

  // Fetch
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const url = market === 'all' ? '/api/asset-map/feed' : `/api/asset-map/feed?market=${market}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled) setResources(json.resources || []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'failed_to_load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [market]);

  // Init Leaflet (client-only)
  useEffect(() => {
    let active = true;
    (async () => {
      const L = await import('leaflet');
      // Inject leaflet CSS once
      const linkId = 'leaflet-css';
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }
      if (!active || !mapRef.current) return;
      LRef.current = L;
      if (!mapInstance.current) {
        mapInstance.current = L.map(mapRef.current, {
          center: MARKET_CENTERS[market] || [37.6872, -97.3301],
          zoom: 11,
          scrollWheelZoom: false,
        });
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 19,
        }).addTo(mapInstance.current);
        markerLayer.current = L.layerGroup().addTo(mapInstance.current);
      }
    })();
    return () => {
      active = false;
    };
  }, [market]);

  // Refit map view when market changes
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    const c = MARKET_CENTERS[market];
    if (c) map.setView(c, 11);
  }, [market]);

  // Re-render markers when filtered set changes
  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = [r.name, r.notes, r.category, r.city, r.service_area].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, category, query]);

  useEffect(() => {
    const L = LRef.current;
    const map = mapInstance.current;
    const layer = markerLayer.current;
    if (!L || !map || !layer) return;
    layer.clearLayers();
    const pinIcon = L.divIcon({
      className: 'synerg-map-pin',
      html:
        '<span style="display:block;width:14px;height:14px;border-radius:50%;background:#0333FF;box-shadow:0 0 0 4px rgba(3,51,255,0.18), 0 0 12px rgba(3,51,255,0.55);border:2px solid #fff"></span>',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    filtered.forEach((r) => {
      const fallback = CITY_FALLBACK[r.market_slug] || MARKET_CENTERS['wichita-ks'];
      const lat = r.lat ?? fallback[0] + (Math.random() - 0.5) * 0.04;
      const lng = r.lng ?? fallback[1] + (Math.random() - 0.5) * 0.04;
      const m = L.marker([lat, lng], { icon: pinIcon });
      m.bindPopup(
        `<div style="font-family:'Helvetica Neue',Arial,sans-serif;min-width:220px">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">${escapeHtml(r.name)}</div>
          <div style="font-size:12px;color:#555;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px">${escapeHtml(r.category)}</div>
          <div style="font-size:13px;margin-bottom:4px">${escapeHtml(r.address || r.service_area || '')}</div>
          ${r.phone ? `<div style="font-size:13px">${escapeHtml(r.phone)}</div>` : ''}
          ${r.website ? `<div style="font-size:13px;margin-top:6px"><a href="${escapeAttr(r.website)}" target="_blank" rel="noopener" style="color:#0333FF">Visit website →</a></div>` : ''}
        </div>`,
      );
      layer.addLayer(m);
    });
  }, [filtered]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    resources.forEach((r) => set.add(r.category));
    return Array.from(set).sort();
  }, [resources]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-4">
        <div className="glass p-5">
          <div className="eyebrow mb-3">Filters</div>
          <div className="flex flex-col gap-3">
            <label className="text-[13px]">
              <span className="block mb-1.5" style={{ color: 'var(--mid)' }}>Market</span>
              <select
                value={market}
                onChange={(e) => setMarket(e.target.value)}
                className="w-full rounded-lg px-3 py-2 border hairline bg-transparent"
              >
                {Object.entries(MARKET_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>
            <label className="text-[13px]">
              <span className="block mb-1.5" style={{ color: 'var(--mid)' }}>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg px-3 py-2 border hairline bg-transparent"
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </label>
            <label className="text-[13px]">
              <span className="block mb-1.5" style={{ color: 'var(--mid)' }}>Search</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="name, neighborhood, service..."
                className="w-full rounded-lg px-3 py-2 border hairline bg-transparent"
              />
            </label>
          </div>
          <div className="mt-4 text-[12px]" style={{ color: 'var(--mid)' }}>
            {loading ? 'Loading…' : `${filtered.length} resources shown · ${resources.length} total`}
            {error && <div style={{ color: '#C0392B' }}>Error: {error}</div>}
          </div>
        </div>
        <div className="glass p-5 max-h-[60vh] overflow-y-auto">
          <div className="eyebrow mb-3">Directory</div>
          <ul className="flex flex-col divide-y hairline">
            {filtered.slice(0, 50).map((r) => (
              <li key={r.id} className="py-3">
                <p className="text-[14px] font-semibold leading-snug">{r.name}</p>
                <p className="text-[11px] uppercase tracking-wider mt-0.5" style={{ color: 'var(--mid)' }}>
                  {r.category.replace(/_/g, ' ')} · {r.city}
                </p>
                {r.phone && <p className="text-[13px] mt-1">{r.phone}</p>}
                {r.website && (
                  <a href={r.website} target="_blank" rel="noopener noreferrer" className="text-[12px]" style={{ color: 'var(--accent)' }}>
                    Visit website →
                  </a>
                )}
              </li>
            ))}
            {filtered.length === 0 && !loading && (
              <li className="py-6 text-[14px]" style={{ color: 'var(--mid)' }}>No resources match these filters.</li>
            )}
          </ul>
        </div>
      </div>
      <div className="lg:col-span-2 glass overflow-hidden" style={{ minHeight: 520 }}>
        <div ref={mapRef} style={{ height: '70vh', minHeight: 520, width: '100%' }} />
      </div>
    </div>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
function escapeAttr(s: string): string {
  return escapeHtml(s);
}
