import { useEffect } from 'react';

interface AsciiAnimalsApp {
  reducedMotion?: {
    matches: boolean;
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  };
  onMotionPreference?: () => void;
  schedule?: () => void;
}

interface AsciiAnimalsInstance {
  destroy: () => void;
  setFps?: (fps: number) => void;
  app?: AsciiAnimalsApp;
}

interface AsciiAnimalsGlobal {
  start: (
    canvas: HTMLCanvasElement,
    settings: {
      animal: string;
      transparent: boolean;
      background: number;
      tuning: {
        butterflies: {
          fog: number;
          density?: number;
          separation?: number;
        };
      };
    }
  ) => AsciiAnimalsInstance;
}

export default function AsciiButterfliesOverlay() {
  useEffect(() => {
    const canvas = document.getElementById('ascii-butterflies') as HTMLCanvasElement | null;
    const asciiAnimals = (globalThis as unknown as { AsciiAnimals?: AsciiAnimalsGlobal }).AsciiAnimals;

    if (!canvas || !asciiAnimals) {
      return;
    }

    const butterflies = asciiAnimals.start(canvas, {
      animal: 'butterflies',
      transparent: true,
      background: 0,
      tuning: {
        butterflies: {
          fog: 0,
          density: 0.25,
          separation: 1000,
        },
      },
    });

    // Keep the butterflies flying even if the OS/browser reports prefers-reduced-motion: reduce
    if (butterflies.app?.reducedMotion) {
      if (butterflies.app.onMotionPreference) {
        butterflies.app.reducedMotion.removeEventListener?.(
          'change',
          butterflies.app.onMotionPreference
        );
      }
      butterflies.app.reducedMotion = {
        matches: false,
        addEventListener() {},
        removeEventListener() {},
      };
      butterflies.app.schedule?.();
    }
    butterflies.setFps?.(40);

    return () => {
      butterflies.destroy();
    };
  }, []);

  return (
    <canvas
      id="ascii-butterflies"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
        background: 'transparent',
        willChange: 'transform',
        transform: 'translateZ(0)',
        fontFamily: "'Geist Mono', ui-monospace, Menlo, monospace",
      }}
    />
  );
}
