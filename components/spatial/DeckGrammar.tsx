/**
 * COHESION SYNERGY v0.19 — Deck Grammar primitives
 *
 * Pure White System visual grammar pulled from the Universal External
 * Partner Deck: KPI cards (big number + tiny indigo caption), bar chart
 * (indigo bars on white with tabular-nums labels), capital table
 * (hairline borders, mono column headers in indigo, black body values).
 *
 * All primitives are self-contained inline-style components — no CSS
 * dependency beyond the CSS custom properties (--bone, --indigo, --ash,
 * --whisper, --whisper-2, --lavender, --font-display, --font-mono)
 * already defined in globals.css.
 */
import { ReactNode } from 'react';

/* ------------------------------------------------------------------
 * KPI Card — big number + tiny indigo caption + optional footnote
 * ---------------------------------------------------------------- */
export function KpiCard({
  value,
  caption,
  note,
}: {
  value: string;
  caption: string;
  note?: string;
}) {
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid rgba(43,43,43,0.14)',
        borderRadius: 22,
        padding: '26px 24px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        boxShadow: '0 1px 0 rgba(43,43,43,0.04)',
        minHeight: 148,
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 10,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: 'var(--indigo)',
        }}
      >
        {caption}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 40,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: 'var(--bone)',
          lineHeight: 1.02,
          fontVariantNumeric: 'tabular-nums',
          fontStretch: '115%',
        }}
      >
        {value}
      </div>
      {note && (
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'var(--ash)',
            lineHeight: 1.4,
            marginTop: 4,
          }}
        >
          {note}
        </div>
      )}
    </div>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 14,
        marginTop: 24,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------
 * BarChart — indigo bars on white with tabular-nums labels
 * ---------------------------------------------------------------- */
export interface BarDatum {
  label: string;
  value: number;
  format?: (v: number) => string;
}

export function BarChart({
  data,
  title,
  unit = '$M',
  accent = 'var(--indigo)',
  height = 220,
}: {
  data: BarDatum[];
  title: string;
  unit?: string;
  accent?: string;
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid rgba(43,43,43,0.14)',
        borderRadius: 22,
        padding: '24px 26px 22px',
        boxShadow: '0 1px 0 rgba(43,43,43,0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: 22,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 18,
            fontWeight: 600,
            color: 'var(--bone)',
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--ash)',
          }}
        >
          {unit}
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length}, 1fr)`,
          gap: 12,
          alignItems: 'end',
          height,
          borderBottom: '1px solid rgba(43,43,43,0.14)',
          paddingBottom: 0,
        }}
      >
        {data.map((d) => {
          const pct = max > 0 ? d.value / max : 0;
          const barH = Math.max(pct * (height - 40), 3);
          return (
            <div
              key={d.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'end',
                height: '100%',
                gap: 8,
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'var(--bone)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {d.format ? d.format(d.value) : `$${d.value}M`}
              </div>
              <div
                style={{
                  width: '78%',
                  maxWidth: 44,
                  height: barH,
                  background: accent,
                  borderRadius: '3px 3px 0 0',
                  transition: 'height 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length}, 1fr)`,
          gap: 12,
          marginTop: 10,
        }}
      >
        {data.map((d) => (
          <div
            key={`lbl-${d.label}`}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--ash)',
              textAlign: 'center',
            }}
          >
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
 * CapitalTable — hairline borders, mono indigo headers, tabular values
 * ---------------------------------------------------------------- */
export interface TableCol {
  key: string;
  label: string;
}
export interface TableRow {
  [k: string]: string;
}

export function CapitalTable({
  cols,
  rows,
  title,
}: {
  cols: TableCol[];
  rows: TableRow[];
  title?: string;
}) {
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid rgba(43,43,43,0.14)',
        borderRadius: 22,
        padding: '24px 26px 22px',
        boxShadow: '0 1px 0 rgba(43,43,43,0.04)',
        overflow: 'hidden',
      }}
    >
      {title && (
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 18,
            fontWeight: 600,
            color: 'var(--bone)',
            letterSpacing: '-0.01em',
            marginBottom: 18,
          }}
        >
          {title}
        </div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <thead>
            <tr>
              {cols.map((c) => (
                <th
                  key={c.key}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.22em',
                    textTransform: 'uppercase',
                    color: 'var(--indigo)',
                    textAlign: 'left',
                    padding: '10px 14px 12px',
                    borderBottom: '1px solid rgba(43,43,43,0.16)',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {cols.map((c, ci) => (
                  <td
                    key={c.key}
                    style={{
                      fontFamily: ci === 0 ? 'var(--font-mono)' : 'var(--font-display)',
                      fontSize: ci === 0 ? 11 : 15,
                      fontWeight: ci === 0 ? 500 : 500,
                      letterSpacing: ci === 0 ? '0.14em' : '-0.005em',
                      textTransform: ci === 0 ? 'uppercase' : 'none',
                      color: ci === 0 ? 'var(--ash)' : 'var(--bone)',
                      padding: '12px 14px',
                      borderBottom:
                        i === rows.length - 1 ? 'none' : '1px solid rgba(43,43,43,0.08)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
 * SectionHead — display heading + short paragraph
 * ---------------------------------------------------------------- */
export function SectionHead({
  eyebrow,
  title,
  body,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
}) {
  return (
    <div style={{ marginTop: 48, marginBottom: 20, maxWidth: 780 }}>
      {eyebrow && (
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--indigo)',
            marginBottom: 12,
          }}
        >
          {eyebrow}
        </div>
      )}
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 30,
          fontWeight: 700,
          color: 'var(--bone)',
          letterSpacing: '-0.015em',
          margin: 0,
          marginBottom: body ? 12 : 0,
          fontStretch: '115%',
          lineHeight: 1.1,
        }}
      >
        {title}
      </h2>
      {body && (
        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: 'var(--ash)',
            margin: 0,
          }}
        >
          {body}
        </p>
      )}
    </div>
  );
}
