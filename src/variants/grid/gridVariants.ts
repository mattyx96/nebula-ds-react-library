import {cva} from 'class-variance-authority';

export const gridSpaceVariants = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
] as const;

export const gridColumnVariants = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '12',
  'auto-fit',
  'auto-fill',
] as const;

export const gridMinColumnVariants = ['S', 'M', 'L'] as const;

export const gridAlignVariants = ['start', 'center', 'end', 'stretch'] as const;

export const gridJustifyVariants = [
  'start',
  'center',
  'end',
  'stretch',
] as const;

export const gridSpanVariants = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  'full',
] as const;

export const gridRowSpanVariants = ['1', '2', '3', '4', '5', '6'] as const;

export const gridSubgridVariants = ['none', 'rows', 'columns', 'both'] as const;

export const gridBreakpoints = ['base', 'sm', 'md', 'lg', 'xl'] as const;

export type GridSpace = (typeof gridSpaceVariants)[number] | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type GridColumnCount = 1 | 2 | 3 | 4 | 5 | 6 | 12 | '1' | '2' | '3' | '4' | '5' | '6' | '12';
export type GridColumnsMode = GridColumnCount | 'auto-fit' | 'auto-fill';
export type GridMinColumn = (typeof gridMinColumnVariants)[number];
export type GridAlign = (typeof gridAlignVariants)[number];
export type GridJustify = (typeof gridJustifyVariants)[number];
export type GridSpan =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '12'
  | 'full';
export type GridRowSpan = 1 | 2 | 3 | 4 | 5 | 6 | '1' | '2' | '3' | '4' | '5' | '6';
export type GridSubgrid = boolean | (typeof gridSubgridVariants)[number];
export type GridBreakpoint = (typeof gridBreakpoints)[number];

export type ResponsiveValue<T> = {
  base?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
};

export const gridVariants = cva('nb-grid', {
  variants: {
    gap: {
      '0': 'nb-grid--gap-0',
      '1': 'nb-grid--gap-1',
      '2': 'nb-grid--gap-2',
      '3': 'nb-grid--gap-3',
      '4': 'nb-grid--gap-4',
      '5': 'nb-grid--gap-5',
      '6': 'nb-grid--gap-6',
      '7': 'nb-grid--gap-7',
      '8': 'nb-grid--gap-8',
      '9': 'nb-grid--gap-9',
      '10': 'nb-grid--gap-10',
    },
    rowGap: {
      '0': 'nb-grid--row-gap-0',
      '1': 'nb-grid--row-gap-1',
      '2': 'nb-grid--row-gap-2',
      '3': 'nb-grid--row-gap-3',
      '4': 'nb-grid--row-gap-4',
      '5': 'nb-grid--row-gap-5',
      '6': 'nb-grid--row-gap-6',
      '7': 'nb-grid--row-gap-7',
      '8': 'nb-grid--row-gap-8',
      '9': 'nb-grid--row-gap-9',
      '10': 'nb-grid--row-gap-10',
    },
    columnGap: {
      '0': 'nb-grid--col-gap-0',
      '1': 'nb-grid--col-gap-1',
      '2': 'nb-grid--col-gap-2',
      '3': 'nb-grid--col-gap-3',
      '4': 'nb-grid--col-gap-4',
      '5': 'nb-grid--col-gap-5',
      '6': 'nb-grid--col-gap-6',
      '7': 'nb-grid--col-gap-7',
      '8': 'nb-grid--col-gap-8',
      '9': 'nb-grid--col-gap-9',
      '10': 'nb-grid--col-gap-10',
    },
    padding: {
      '0': 'nb-grid--pad-0',
      '1': 'nb-grid--pad-1',
      '2': 'nb-grid--pad-2',
      '3': 'nb-grid--pad-3',
      '4': 'nb-grid--pad-4',
      '5': 'nb-grid--pad-5',
      '6': 'nb-grid--pad-6',
      '7': 'nb-grid--pad-7',
      '8': 'nb-grid--pad-8',
      '9': 'nb-grid--pad-9',
      '10': 'nb-grid--pad-10',
    },
    minColumn: {
      S: 'nb-grid--min-s',
      M: 'nb-grid--min-m',
      L: 'nb-grid--min-l',
    },
    align: {
      start: 'nb-grid--align-start',
      center: 'nb-grid--align-center',
      end: 'nb-grid--align-end',
      stretch: 'nb-grid--align-stretch',
    },
    justify: {
      start: 'nb-grid--justify-start',
      center: 'nb-grid--justify-center',
      end: 'nb-grid--justify-end',
      stretch: 'nb-grid--justify-stretch',
    },
    fullHeight: {
      true: 'nb-grid--full-height',
      false: '',
    },
  },
  defaultVariants: {
    gap: '6',
    minColumn: 'M',
    align: 'stretch',
    justify: 'stretch',
    fullHeight: false,
  },
});

export const gridItemVariants = cva('nb-grid__item', {
  variants: {
    alignSelf: {
      start: 'nb-grid__item--align-start',
      center: 'nb-grid__item--align-center',
      end: 'nb-grid__item--align-end',
      stretch: 'nb-grid__item--align-stretch',
    },
    justifySelf: {
      start: 'nb-grid__item--justify-start',
      center: 'nb-grid__item--justify-center',
      end: 'nb-grid__item--justify-end',
      stretch: 'nb-grid__item--justify-stretch',
    },
    subgrid: {
      none: '',
      rows: 'nb-grid__item--subgrid-rows',
      columns: 'nb-grid__item--subgrid-cols',
      both: 'nb-grid__item--subgrid-both',
    },
  },
  defaultVariants: {
    subgrid: 'none',
  },
});
