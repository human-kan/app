import React, { useEffect, useId, useLayoutEffect, useState } from 'react';

/**
 * Generates a closed clockwise SVG path for a rectangle with G2 curvature-continuous
 * (squircle-style) corners. Each half-corner uses a cubic Bezier whose first three
 * control points are collinear with the adjoining straight edge (zero curvature at the
 * edge join) and whose final tangent aligns smoothly at the 45-degree corner midpoint.
 */
export function buildG2RectPath(x: number, y: number, w: number, h: number, radius: number): string {
  const width = Math.max(0, w);
  const height = Math.max(0, h);
  if (width === 0 || height === 0) return '';

  const maxR = Math.min(width, height) / 3.4;
  const r = Math.max(0, Math.min(radius, maxR));
  if (r <= 0.5) {
    return `M${x} ${y}H${x + width}V${y + height}H${x}Z`;
  }

  const L = +(1.6 * r).toFixed(2);
  const d = +(0.285 * r).toFixed(2);
  const a = +(0.48 * (L - 2 * d)).toFixed(2);

  const xR = +(x + width).toFixed(2);
  const yB = +(y + height).toFixed(2);
  const x0 = +x.toFixed(2);
  const y0 = +y.toFixed(2);
  const f = (n: number) => +n.toFixed(2);

  return [
    `M${f(x0 + L)} ${y0}`,
    `L${f(xR - L)} ${y0}`,
    `C${f(xR - L + a)} ${y0} ${f(xR - 2 * d)} ${y0} ${f(xR - d)} ${f(y0 + d)}`,
    `C${xR} ${f(y0 + 2 * d)} ${xR} ${f(y0 + L - a)} ${xR} ${f(y0 + L)}`,
    `L${xR} ${f(yB - L)}`,
    `C${xR} ${f(yB - L + a)} ${xR} ${f(yB - 2 * d)} ${f(xR - d)} ${f(yB - d)}`,
    `C${f(xR - 2 * d)} ${yB} ${f(xR - L + a)} ${yB} ${f(xR - L)} ${yB}`,
    `L${f(x0 + L)} ${yB}`,
    `C${f(x0 + L - a)} ${yB} ${f(x0 + 2 * d)} ${yB} ${f(x0 + d)} ${f(yB - d)}`,
    `C${x0} ${f(yB - 2 * d)} ${x0} ${f(yB - L + a)} ${x0} ${f(yB - L)}`,
    `L${x0} ${f(y0 + L)}`,
    `C${x0} ${f(y0 + L - a)} ${x0} ${f(y0 + 2 * d)} ${f(x0 + d)} ${f(y0 + d)}`,
    `C${f(x0 + 2 * d)} ${y0} ${f(x0 + L - a)} ${y0} ${f(x0 + L)} ${y0}`,
    'Z',
  ].join('');
}

interface ViewportSize {
  vw: number;
  vh: number;
}

const getViewportSize = (): ViewportSize => ({
  vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
  vh: typeof window !== 'undefined' ? window.innerHeight : 900,
});

const SiteFrameBezel: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const clipId = `g2-bezel-clip-${uid}`;
  const gradId = `g2-bezel-spec-${uid}`;
  const [size, setSize] = useState<ViewportSize>(getViewportSize);

  useEffect(() => {
    const onResize = () => setSize(getViewportSize());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { vw, vh } = size;
  const isMobile = vw <= 768;
  const inset = isMobile ? 6 : 16;
  const radius = isMobile ? 18 : 44;

  const innerPath = buildG2RectPath(
    inset,
    inset,
    Math.max(0, vw - inset * 2),
    Math.max(0, vh - inset * 2),
    radius,
  );
  const outerBezelPath = innerPath ? `M0 0H${vw}V${vh}H0Z${innerPath}` : '';

  const scrollInsetLeft = isMobile ? 6 : 18;
  const scrollInsetRight = isMobile ? 6 : 20;
  const scrollInsetY = isMobile ? 6 : 18;
  const scrollW = Math.max(0, vw - scrollInsetLeft - scrollInsetRight);
  const scrollH = Math.max(0, vh - scrollInsetY * 2);
  const scrollRadius = isMobile ? 18 : 42;
  const scrollClipPath = buildG2RectPath(0, 0, scrollW, scrollH, scrollRadius);

  useLayoutEffect(() => {
    if (scrollClipPath) {
      document.documentElement.style.setProperty('--g2-scroll-clip', `path('${scrollClipPath}')`);
    }
    return () => {
      document.documentElement.style.removeProperty('--g2-scroll-clip');
    };
  }, [scrollClipPath]);

  if (!innerPath) return null;

  return (
    <svg
      className="site-frame-overlay"
      aria-hidden="true"
      width={vw}
      height={vh}
      viewBox={`0 0 ${vw} ${vh}`}
      fill="none"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={innerPath} />
        </clipPath>
        <linearGradient id={gradId} x1="0" y1={inset} x2="0" y2={inset + radius * 1.4} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--bezel-highlight)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--bezel-highlight)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer G2 bezel mask covering corners smoothly outside the curved frame */}
      <path d={outerBezelPath} fill="var(--bezel-outer)" fillRule="evenodd" />

      {/* Soft concentric G2 inner shadow vignette clipped to the viewport opening */}
      <g clipPath={`url(#${clipId})`}>
        <path d={innerPath} stroke="var(--bezel-vignette)" strokeWidth="64" strokeOpacity="var(--bezel-vig-1)" />
        <path d={innerPath} stroke="var(--bezel-vignette)" strokeWidth="36" strokeOpacity="var(--bezel-vig-2)" />
        <path d={innerPath} stroke="var(--bezel-vignette)" strokeWidth="14" strokeOpacity="var(--bezel-vig-3)" />
        <path d={innerPath} stroke={`url(#${gradId})`} strokeWidth="2.5" />
      </g>

      {/* Crisp G2 hairline bezel edge */}
      <path d={innerPath} stroke="var(--bezel-border)" strokeWidth="1.5" />
    </svg>
  );
};

export default SiteFrameBezel;
