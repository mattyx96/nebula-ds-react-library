import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {ThemeProvider} from '../ThemeProvider.tsx';
import {themes, useTheme} from '../themeContext.ts';

const Consumer = () => {
  const {theme} = useTheme();
  return <div data-testid="consumer">{theme}</div>;
};

describe('ThemeProvider', () => {
  it('renders data-nb-theme="light" by default', () => {
    const {container} = render(
      <ThemeProvider>
        <Consumer/>
      </ThemeProvider>
    );
    expect(container.querySelector('[data-nb-theme="light"]')).toBeTruthy();
    expect(screen.getByTestId('consumer')).toHaveTextContent('light');
  });

  it('renders data-nb-theme="dark" when theme="dark"', () => {
    const {container} = render(
      <ThemeProvider theme="dark">
        <Consumer/>
      </ThemeProvider>
    );
    expect(container.querySelector('[data-nb-theme="dark"]')).toBeTruthy();
    expect(screen.getByTestId('consumer')).toHaveTextContent('dark');
  });

  it('lets an inner provider override the outer one in its subtree only', () => {
    render(
      <ThemeProvider theme="dark">
        <div>
          <Consumer/>
        </div>
        <ThemeProvider theme="light">
          <Consumer/>
        </ThemeProvider>
      </ThemeProvider>
    );
    const consumers = screen.getAllByTestId('consumer');
    expect(consumers[0]).toHaveTextContent('dark');
    expect(consumers[1]).toHaveTextContent('light');
  });

  it('useTheme returns the default outside a provider', () => {
    const Readout = () => {
      const {theme, themes: registry} = useTheme();
      return (
        <div>
          <span data-testid="theme">{theme}</span>
          <span data-testid="registry">{registry.join(',')}</span>
        </div>
      );
    };
    render(<Readout/>);
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(screen.getByTestId('registry')).toHaveTextContent('light,dark');
  });

  it('setTheme updates the wrapper attribute', () => {
    const Toggle = () => {
      const {theme, setTheme} = useTheme();
      return (
        <button type="button" onClick={() => setTheme('dark')}>
          {theme}
        </button>
      );
    };
    const {container} = render(
      <ThemeProvider theme="light">
        <Toggle/>
      </ThemeProvider>
    );
    expect(container.querySelector('[data-nb-theme="light"]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button'));
    expect(container.querySelector('[data-nb-theme="dark"]')).toBeTruthy();
  });

  it('exposes the themes registry', () => {
    expect(themes).toEqual(['light', 'dark']);
  });

  it('defaults to gemini-orbital stylePreset and allows switching presets', () => {
    const PresetToggle = () => {
      const {stylePreset, setStylePreset} = useTheme();
      return (
        <button type="button" onClick={() => setStylePreset('bauhaus-74')}>
          {stylePreset}
        </button>
      );
    };
    const {container} = render(
      <ThemeProvider>
        <PresetToggle/>
      </ThemeProvider>
    );
    expect(container.querySelector('[data-nb-style="gemini-orbital"]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'gemini-orbital'}));
    expect(container.querySelector('[data-nb-style="bauhaus-74"]')).toBeTruthy();
  });

  it('target="document" reflects the theme and stylePreset on <html> and cleans up on unmount', () => {
    const {unmount} = render(
      <ThemeProvider theme="dark" stylePreset="gemini-orbital" target="document">
        <Consumer/>
      </ThemeProvider>
    );
    expect(document.documentElement.getAttribute('data-nb-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-nb-style')).toBe('gemini-orbital');
    expect(screen.getByTestId('consumer')).toHaveTextContent('dark');
    unmount();
    expect(document.documentElement.hasAttribute('data-nb-theme')).toBe(false);
    expect(document.documentElement.hasAttribute('data-nb-style')).toBe(false);
  });

  it('target="document" renders no wrapper and follows setTheme on <html>', () => {
    const Toggle = () => {
      const {theme, setTheme} = useTheme();
      return (
        <button type="button" onClick={() => setTheme('dark')}>
          {theme}
        </button>
      );
    };
    const {container} = render(
      <ThemeProvider theme="light" target="document">
        <Toggle/>
      </ThemeProvider>
    );
    // Document mode themes <html>, not a wrapper div: portalled overlays
    // (toast, menu, dialog) land in document.body under <html data-nb-theme>
    // and therefore inherit the theme too. This is the stated portal policy.
    expect(container.querySelector('.nb-theme-provider')).toBeNull();
    expect(document.documentElement.getAttribute('data-nb-theme')).toBe('light');
    fireEvent.click(screen.getByRole('button'));
    expect(document.documentElement.getAttribute('data-nb-theme')).toBe('dark');
  });
});
