import type {Meta, StoryObj} from '@storybook/react';
import {ThemeProvider} from '../ThemeProvider.tsx';
import {stylePresets, useTheme} from '../themeContext.ts';
import {Button} from '../../button/Button.tsx';
import {Panel} from '../../panel/Panel.tsx';
import {Text} from '../../typography/Typography.tsx';

const meta = {
  title: 'Components/ThemeProvider',
  component: ThemeProvider,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Scopes both color theme (`data-nb-theme`: `light | dark`) and visual preset (`data-nb-style`: `apollo-ceramic` default, `bauhaus-74`, `gemini-orbital`, `classic`) to a subtree or the entire document.',
          '**Whole-page apps: `target="document"`** puts both attributes on `<html>` so the page background *and portalled overlays* (`Dialog`, `Toast`, `Sheet`, `Select`) resolve the same theme and preset.',
          'Call `useTheme()` to read or switch `{ theme, setTheme, stylePreset, setStylePreset }` at runtime.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    theme: {
      control: {type: 'inline-radio'},
      options: ['light', 'dark'],
      table: {defaultValue: {summary: 'light'}},
    },
    stylePreset: {
      control: {type: 'inline-radio'},
      options: stylePresets,
      table: {defaultValue: {summary: 'apollo-ceramic'}},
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
    stylePreset: 'apollo-ceramic',
  },
} satisfies Meta<typeof ThemeProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

const DemoCard = ({label}: {label: string}) => (
  <Panel surface="elevated" outline="200" renderTitle={<Text variant="header6">{label}</Text>}>
    <div className="nb-demo-row">
      <Button size="S" variant="standard" rounded="L" text="Inspect"/>
      <Button size="S" variant="filled" rounded="R" text="Launch"/>
    </div>
  </Panel>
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
  parameters: {
    docs: {
      source: {
        code: `<ThemeProvider theme="light">
  <Panel surface="elevated" outline="200" title="Light subtree">...</Panel>
</ThemeProvider>
<ThemeProvider theme="dark">
  <Panel surface="elevated" outline="200" title="Dark subtree">...</Panel>
</ThemeProvider>`,
      },
    },
  },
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

export const StylePresets: Story = {
  parameters: {
    docs: {
      source: {
        code: `{stylePresets.map((preset) => (
  <ThemeProvider key={preset} theme="light" stylePreset={preset}>
    <Panel surface="elevated" outline="200" title={preset}>...</Panel>
  </ThemeProvider>
))}`,
      },
    },
  },
  render: () => (
    <div className="nb-demo-row">
      {stylePresets.map((preset) => (
        <ThemeProvider key={preset} theme="light" stylePreset={preset}>
          <DemoCard label={preset}/>
        </ThemeProvider>
      ))}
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
      source: {
        code: `<ThemeProvider theme="light" stylePreset="apollo-ceramic" target="document">
  <FlashProvider>
    <ToastProvider placement="bottom-end">
      <App />
    </ToastProvider>
  </FlashProvider>
</ThemeProvider>`,
      },
    },
  },
};

export const Interactive: Story = {
  parameters: {
    docs: {
      source: {
        code: `const {theme, setTheme, stylePreset, setStylePreset} = useTheme();

<Button
  variant="outlined"
  rounded="R"
  text={\`Switch to \${theme === 'light' ? 'dark' : 'light'}\`}
  onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
/>`,
      },
    },
  },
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
