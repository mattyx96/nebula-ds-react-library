import {VariantProps} from 'class-variance-authority';
import {checkboxVariants} from './checkboxVariants.ts';
import {buttonSizeVariants} from '../button';

export type CheckboxVariants = VariantProps<typeof checkboxVariants>;

export type CheckboxSize = NonNullable<CheckboxVariants['size']>;

export const checkboxSizeVariants = buttonSizeVariants;

export {checkboxVariants};
