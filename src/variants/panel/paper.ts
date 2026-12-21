import {cva} from 'class-variance-authority';

export const panelVariants = cva('nb-panel__inner', {
  variants: {
    surface: {
      default: 'nb-panel--surface-default',
      subtle: 'nb-panel--surface-subtle',
      elevated: 'nb-panel--surface-elevated',
    },
    outline: {
      '700': 'nb-panel--outline-700',
      '500': 'nb-panel--outline-500',
      '200': 'nb-panel--outline-200',
      '50': 'nb-panel--outline-50',
    },
    size: {
      L: 'nb-panel--size-L',
      M: 'nb-panel--size-M',
      S: 'nb-panel--size-S',
    },
  },
  defaultVariants: {
    surface: 'default',
    outline: '200',
    size: 'M',
  },
});
