import {create} from 'storybook/theming/create';

/**
 * Storybook UI theme aligned with Nebula 2.0's default **Apollo Ceramic**
 * visual system (warm alabaster surfaces, anodized slate toolbar, burnt
 * apricot primary accent, Michroma + Instrument Sans + Fragment Mono typography).
 */
export const theme: ReturnType<typeof create> = create({
  base: 'light',

  // Brand (Apollo Ceramic)
  colorPrimary: '#E87424',
  colorSecondary: '#C94A29',

  // UI surfaces
  appBg: '#EAE6DC',
  appContentBg: '#F4F2EC',
  appHoverBg: '#DFDAD0',
  appPreviewBg: '#F4F2EC',
  appBorderColor: '#D4CEC2',
  appBorderRadius: 10,

  // Typography
  fontBase: "'Instrument Sans', sans-serif",
  fontCode: "'Fragment Mono', monospace",

  // Text colors
  textColor: '#222428',
  textInverseColor: '#F4F2EC',
  textMutedColor: '#55585E',

  // Toolbar (Apollo Ceramic anodized slate bar with bright apricot selection)
  barTextColor: '#F4F2EC',
  barHoverColor: '#FF9A4D',
  barSelectedColor: '#FF9A4D',
  barBg: '#1B1D20',

  // Buttons
  buttonBg: '#F8F7F3',
  buttonBorder: '#9F988B',

  // Boolean controls
  booleanBg: '#D4CEC2',
  booleanSelectedBg: '#E87424',

  // Form controls
  inputBg: '#F8F7F3',
  inputBorder: '#9F988B',
  inputTextColor: '#222428',
  inputBorderRadius: 6,

  gridCellSize: 8,

  brandTitle: 'Nebula Design System 2.0',
  brandUrl: 'https://nebula-ds-react-library.irongalaxy.space',
  brandImage: '/nebula_logo_type.png',
  brandTarget: '_self',
});
