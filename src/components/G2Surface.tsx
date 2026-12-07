import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { buildG2RectPath } from './SiteFrameBezel';

export interface G2GlassBoxProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'nav' | 'footer' | 'header';
  radius: number;
  mobileRadius?: number;
  mobileBreakpoint?: number;
  borderColor?: string;
  topHighlightColor?: string;
  bottomShadeColor?: string;
  children: React.ReactNode;
}

interface BoxMetrics {
  width: number;
  height: number;
  isMobile: boolean;
}

/**
 * Glassmorphic container clipped to a true mathematical G2 curvature-continuous
 * (squircle) boundary via CSS `clip-path: path(...)` with matching SVG hairline
 * border and specular highlight strokes so corners remain G2 across browsers.
 */
export const G2GlassBox: React.FC<G2GlassBoxProps> = ({
  as = 'div',
  radius,
  mobileRadius,
  mobileBreakpoint = 768,
  borderColor = 'rgb(255 236 212 / 24%)',
  topHighlightColor = 'rgb(255 242 225 / 38%)',
  bottomShadeColor = 'rgb(11 6 5 / 34%)',
  style,
  children,
  ...rest
}) => {
  const hostRef = useRef<HTMLElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const clipId = `g2-box-clip-${uid}`;
  const topGradId = `g2-box-top-${uid}`;
  const botGradId = `g2-box-bot-${uid}`;

  const [metrics, setMetrics] = useState<BoxMetrics>({
    width: 0,
    height: 0,
    isMobile: typeof window !== 'undefined' ? window.innerWidth <= mobileBreakpoint : false,
  });

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      const isMobile = typeof window !== 'undefined' ? window.innerWidth <= mobileBreakpoint : false;
      setMetrics((prev) =>
        prev.width === width && prev.height === height && prev.isMobile === isMobile
          ? prev
          : { width, height, isMobile }
      );
    };

    measure();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [mobileBreakpoint]);

  useEffect(() => {
    // Re-sync after web fonts settle so multiline footers/navs match exact height.
    if (document.fonts?.ready) {
      let alive = true;
      document.fonts.ready.then(() => {
        if (!alive || !hostRef.current) return;
        const el = hostRef.current;
        const width = el.offsetWidth;
        const height = el.offsetHeight;
        const isMobile = window.innerWidth <= mobileBreakpoint;
        setMetrics((prev) =>
          prev.width === width && prev.height === height && prev.isMobile === isMobile
            ? prev
            : { width, height, isMobile }
        );
      });
      return () => {
        alive = false;
      };
    }
  }, [mobileBreakpoint]);

  const { width, height, isMobile } = metrics;
  const activeRadius = isMobile && mobileRadius !== undefined ? mobileRadius : radius;

  const clipPathD = width > 0 && height > 0 ? buildG2RectPath(0, 0, width, height, activeRadius) : '';
  const strokePathD =
    width > 2 && height > 2
      ? buildG2RectPath(0.6, 0.6, width - 1.2, height - 1.2, Math.max(2, activeRadius - 0.6))
      : '';

  const mergedStyle: React.CSSProperties = {
    ...style,
    position: style?.position ?? 'relative',
    overflow: style?.overflow ?? 'hidden',
    ...(clipPathD
      ? {
          clipPath: `path('${clipPathD}')`,
          WebkitClipPath: `path('${clipPathD}')`,
          border: 'none',
          borderRadius: 0,
        }
      : {
          borderRadius: activeRadius,
        }),
  };

  const Tag = as as React.ElementType;

  return (
    <Tag ref={hostRef} style={mergedStyle} {...rest}>
      {children}
      {clipPathD && strokePathD && (
        <svg
          aria-hidden="true"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={clipPathD} />
            </clipPath>
            <linearGradient
              id={topGradId}
              x1="0"
              y1="0"
              x2="0"
              y2={Math.min(height * 0.55, Math.max(22, activeRadius * 1.45))}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={topHighlightColor} stopOpacity="1" />
              <stop offset="100%" stopColor={topHighlightColor} stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id={botGradId}
              x1="0"
              y1={height}
              x2="0"
              y2={Math.max(height * 0.45, height - Math.max(22, activeRadius * 1.45))}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={bottomShadeColor} stopOpacity="1" />
              <stop offset="100%" stopColor={bottomShadeColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <path d={strokePathD} stroke={`url(#${topGradId})`} strokeWidth="2.2" />
            <path d={strokePathD} stroke={`url(#${botGradId})`} strokeWidth="2" />
          </g>
          <path d={strokePathD} stroke={borderColor} strokeWidth="1.2" />
        </svg>
      )}
    </Tag>
  );
};

export default G2GlassBox;
