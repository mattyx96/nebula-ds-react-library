import {VariantProps} from 'class-variance-authority';
import {panelVariants} from './paper';

export type PaperVariants = VariantProps<typeof panelVariants>;
export type PanelVariants = PaperVariants;

export const panelSurfaceVariants = [
  'default',
  'subtle',
  'elevated',
] as const satisfies Omit<PaperVariants['surface'], 'null' | 'undefined'>;

export const panelOutlineVariants = [
  '700',
  '500',
  '200',
  '50',
] as const satisfies Omit<PaperVariants['outline'], 'null' | 'undefined'>;

export const panelSizeVariants = [
  'S',
  'M',
  'L',
] as const satisfies Omit<PaperVariants['size'], 'null' | 'undefined'>;
