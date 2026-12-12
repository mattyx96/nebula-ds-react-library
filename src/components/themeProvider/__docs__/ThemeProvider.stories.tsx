import type {Meta, StoryObj} from '@storybook/react';
import {ThemeProvider} from '../ThemeProvider.tsx';
import {useTheme} from '../themeContext.ts';
import {Button} from '../../button/Button.tsx';
import {Paper} from '../../panel/Panel.tsx';
import {Text} from '../../typography/Typography.tsx';

const meta = {
  title: 'Components/ThemeProvider',
  component: ThemeProvider,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Scopes a theme to a subtree by rendering `<div data-nb-theme="…">`. Every Nebula component below the wrapper switches semantic tokens; nested providers theme only their own subtree (see the SideBySide story).',
          '**Whole-page apps: `target="document"`** puts the attribute on `<html>` instead — the page background *and anything portalled to `document.body`* (toasts, menus, dialogs) resolve the same theme. The default `subtree` mode leaves them on the light `:root` default, which shows as two themes on one dark page. Mount document mode once at the app root; nested document providers are not supported.',
          '`theme` is a controlled prop that also seeds internal state; call `useTheme().setTheme` for a toggle. Without a provider, components render the light theme.',
          'Gotcha (subtree mode): the attribute lives on the wrapper `<div>`, **not** on `<html>` — read theme-scoped CSS variables from the wrapper when using `getComputedStyle`.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    theme: {
      control: {type: 'inline-radio'},
      options: ['light', 'dark'],
      table: {
        defaultValue: {
          summary: 'light',
        },
      },
    },
    target: {
      control: {type: 'inline-radio'},
      options: ['subtree', 'document'],
      table: {
        defaultValue: {
          summary: 'subtree',
        },
      },
    },
    className: {
      control: 'text',
    },
    children: {
      control: {disable: true},
    },
  },
  args: {
    theme: 'light',
  },
} satisfies Meta<typeof ThemeProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

const DemoCard = ({label}: {label: string}) => (
  <Paper surface="elevated" outline="500" renderTitle={<Text variant="header6">{label}</Text>}>
    <div className="nb-demo-block">
      <Text component="span" variant="body1">Themed content</Text>
    </div>
  </Paper>
);

export const Default: Story = {
  args: {
    theme: 'light',
    children: <DemoCard label="Light (default)"/>,
  },
};

export const Dark: Story = {
  args: {
    theme: 'dark',
    children: <DemoCard label="Dark"/>,
  },
};

export const SideBySide: Story = {
  render: () => (
    <div className="nb-demo-col">
      <ThemeProvider theme="light">
        <DemoCard label="Light subtree"/>
      </ThemeProvider>
      <ThemeProvider theme="dark">
        <DemoCard label="Dark subtree"/>
      </ThemeProvider>
    </div>
  ),
};

export const WholeDocument: Story = {
  render: () => {
    const Readout = () => {
      const {theme, setTheme} = useTheme();
      return (
        <div className="nb-demo-col">
          <Button
            variant="outlined"
            text={`Switch to ${theme === 'light' ? 'dark' : 'light'} (whole document)`}
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          />
          <Text component="span" variant="body3">
            target=&quot;document&quot; mirrors data-nb-theme onto &lt;html&gt;, so the
            canvas background and any portal (toast, menu, dialog) follow the
            theme — not just a wrapper subtree. Use it once at the app root.
          </Text>
        </div>
      );
    };
    return (
      <ThemeProvider theme="light" target="document">
        <Readout/>
      </ThemeProvider>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          'The mode for whole-page apps: the theme attribute lands on `<html>`, so the page background and portalled overlays resolve one theme. In the default `subtree` mode they keep the light `:root` default.',
      },
    },
  },
};

export const Interactive: Story = {
  render: () => {
    const Toggle = () => {
      const {theme, setTheme} = useTheme();
      return (
        <div className="nb-demo-col">
          <Button
            variant="outlined"
            text={`Switch to ${theme === 'light' ? 'dark' : 'light'}`}
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          />
          <DemoCard label={`Current: ${theme}`}/>
        </div>
      );
    };
    return (
      <ThemeProvider theme="light">
        <Toggle/>
      </ThemeProvider>
    );
  },
};
