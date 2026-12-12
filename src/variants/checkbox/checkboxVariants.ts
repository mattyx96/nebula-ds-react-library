import {cva} from 'class-variance-authority';

export const checkboxVariants = cva(
  'nb-checkbox',
  {
    variants: {
      size: {
        S: 'nb-checkbox--size-s',
        M: 'nb-checkbox--size-m',
        L: 'nb-checkbox--size-l',
      },
      rounded: {
        Default: 'nb-checkbox--rounded-default',
        R: 'nb-checkbox--rounded-r',
        L: 'nb-checkbox--rounded-l',
      },
    },
    defaultVariants: {
      size: 'M',
      rounded: 'Default',
    },
  }
);
