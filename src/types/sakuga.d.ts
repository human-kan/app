import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface SakugaSliderElement extends HTMLElement {
  value: string;
  valueAsNumber: number;
  disabled: boolean;
}

interface SakugaSliderAttributes extends HTMLAttributes<SakugaSliderElement> {
  value?: string | number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  label?: string;
  unit?: string;
  name?: string;
  disabled?: boolean;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'sakuga-slider': DetailedHTMLProps<SakugaSliderAttributes, SakugaSliderElement>;
    }
  }
}
