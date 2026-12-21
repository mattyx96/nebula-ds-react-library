import type { Preview } from '@storybook/react';
import { useLayoutEffect } from 'react';

import { ThemeProvider } from '../src/components/themeProvider/ThemeProvider';
import {
  stylePresets,
  themes,
  type StylePreset,
} from '../src/components/themeProvider/themeContext';
import { theme } from './theme';

import '../src/index.css';
import '../dist/style.css';

const NebulaThemed = ({
  value,
  preset,
  children,
}: {
  value: (typeof themes)[number];
  preset: StylePreset;
  children: React.ReactNode;
}) => {
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-nb-theme', value);
    document.documentElement.setAttribute('data-nb-style', preset);
  }, [value, preset]);

  return (
    <ThemeProvider theme={value} stylePreset={preset}>
      {children}
    </ThemeProvider>
  );
};

const preview: Preview = {
  decorators: [
    (Story, context) => {
      const current = (context.globals.theme as (typeof themes)[number]) || 'light';
      const preset =
        (context.globals.stylePreset as (typeof stylePresets)[number]) || 'gemini-orbital';
      return (
        <NebulaThemed value={current} preset={preset}>
          <Story />
        </NebulaThemed>
      );
    },
  ],
  globalTypes: {
    theme: {
      description: 'Nebula color theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    stylePreset: {
      description: 'Nebula style preset',
      toolbar: {
        title: 'Style',
        icon: 'component',
        items: [
          { value: 'gemini-orbital', title: 'Gemini Orbital (Default)' },
          { value: 'apollo-ceramic', title: 'Apollo Ceramic' },
          { value: 'bauhaus-74', title: "Bauhaus '74" },
          { value: 'classic', title: 'Classic Nebula (v0.3)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    stylePreset: 'gemini-orbital',
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      theme,
    },
  },
};

export default preview;
