import type {Meta, StoryObj} from '@storybook/react';
import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  BellIcon,
  BookmarkIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  GlobeAltIcon,
  ShareIcon,
  SignalIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import {Panel, PanelActionGroup} from '../Panel.tsx';
import {Text} from '../../typography/Typography.tsx';
import {panelOutlineVariants, panelSizeVariants, panelSurfaceVariants} from '../../../variants/panel';
import {AppShellExample} from '../../../../examples/app-shell/AppShellExample.tsx';

const meta = {
  title: 'Components/Panel',
  component: Panel,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'The **unified container** of Nebula 2.0 (replacing legacy `FramePanel`, `FrameConnector`, and separate card wrappers).',
          '- **3-tier `surface` hierarchy ladder**: `surface` drives background, `outline`, concentric `size` (`dockGap`, scoop/corner radius, padding), string title scale, and `PanelActionGroup` button size: `surface="elevated"` (outer shell: `outline="500"`, `size="L"`, `header4`, `M` actions), omitted/`default` (inner module: `outline="200"`, `size="M"`, `header5`, `S` actions), and `surface="subtle"` (recessed well: `outline="200"`, `size="S"`, `header6`, `S` actions). Nesting steps down automatically (`elevated → default → subtle`).',
          '- **Geometry is decoupled**: sculpted SVG hull is enabled by default (`scooped={true}`); pass `flat` (or `scooped={false}`) for a zero-overhead CSS card without changing surface, outline, size, or title scale.',
          'Pair sculpted panels with `PanelActionGroup` (supports `icon`, `rightIcon`, and `size` override) for automatic three-dots overflow menus on compact widths (`collapseSideActions` folds side bays into the header menu below `sm`) and guaranteed LCARS pill / half-pill horizontal button stacking.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    surface: {
      control: {type: 'inline-radio'},
      options: panelSurfaceVariants,
      table: {defaultValue: {summary: 'default (steps down: elevated → default → subtle)'}},
    },
    outline: {
      control: {type: 'inline-radio'},
      options: panelOutlineVariants,
      table: {defaultValue: {summary: '500 (elevated) / 200 (default, subtle)'}},
    },
    size: {
      control: {type: 'inline-radio'},
      options: panelSizeVariants,
      table: {defaultValue: {summary: 'L (elevated) / M (default) / S (subtle)'}},
    },
    titlePlacement: {
      control: {type: 'inline-radio'},
      options: ['outside', 'inside'],
    },
    footerAlign: {
      control: {type: 'inline-radio'},
      options: ['right', 'left'],
    },
    cornerRadius: {
      control: {type: 'range', min: 0, max: 24, step: 1},
    },
    dockGap: {
      control: {type: 'range', min: 6, max: 20, step: 1},
    },
    bayOutset: {
      control: {type: 'range', min: 0, max: 16, step: 2},
    },
    collapseSideActions: {control: 'boolean'},
    accentBorder: {control: 'boolean'},
    scooped: {control: 'boolean'},
    flat: {control: 'boolean'},
    children: {control: false},
    title: {control: false},
    renderTitle: {control: false},
    renderActions: {control: false},
    headerActions: {control: false},
    leftSideActions: {control: false},
    rightSideActions: {control: false},
    footerActions: {control: false},
  },
  args: {
    surface: 'elevated',
    outline: '500',
    titlePlacement: 'outside',
    footerAlign: 'right',
    accentBorder: false,
    dockGap: 12,
    bayOutset: 0,
    collapseSideActions: true,
    scooped: true,
    flat: false,
    children: null,
  },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Panel
      {...args}
      title="Nebula Command"
      headerActions={
        <PanelActionGroup
          items={[
            {id: 'alerts', label: 'Alerts', icon: <BellIcon/>, iconOnly: true},
            {id: 'share', label: 'Share', icon: <ShareIcon/>},
            {id: 'export', label: 'Export', icon: <ArrowDownTrayIcon/>, variant: 'outlined'},
          ]}
        />
      }
      leftSideActions={
        <PanelActionGroup
          orientation="vertical"
          items={[
            {id: 'telemetry', label: 'Telemetry', icon: <SignalIcon/>, iconOnly: true, variant: 'filled', rounded: 'L'},
            {id: 'propulsion', label: 'Propulsion', icon: <CpuChipIcon/>, iconOnly: true, rounded: 'L'},
            {id: 'nav', label: 'Navigation', icon: <GlobeAltIcon/>, iconOnly: true, rounded: 'L'},
            {id: 'config', label: 'Config', icon: <Cog6ToothIcon/>, iconOnly: true, rounded: 'L'},
          ]}
        />
      }
      rightSideActions={
        <PanelActionGroup
          orientation="vertical"
          items={[
            {id: 'bookmark', label: 'Bookmark', icon: <BookmarkIcon/>, iconOnly: true, rounded: 'R'},
            {id: 'discard', label: 'Discard', icon: <TrashIcon/>, iconOnly: true, rounded: 'R'},
          ]}
        />
      }
      footerActions={
        <PanelActionGroup
          items={[
            {id: 'discard', label: 'Discard', icon: <TrashIcon/>},
            {id: 'reset', label: 'Reset'},
            {id: 'commit', label: 'Commit', icon: <ArrowRightIcon/>, variant: 'filled'},
          ]}
        />
      }
    >
      <Text component="p" variant="body2">
        Continuous single-path SVG hull with uniform corners, independent left and right flank
        coves, and compliant half-pill (<code>- - &gt;</code>) horizontal button stacks.
      </Text>
    </Panel>
  ),
};

export const InsideTitle: Story = {
  render: (args) => (
    <Panel
      {...args}
      titlePlacement="inside"
      title="Inside Roof Title"
      headerActions={
        <PanelActionGroup
          items={[
            {id: 'share', label: 'Share', icon: <ShareIcon/>},
            {id: 'export', label: 'Export', icon: <ArrowDownTrayIcon/>, variant: 'filled'},
          ]}
        />
      }
    >
      <Text component="p" variant="body2">
        With <code>titlePlacement=&quot;inside&quot;</code>, the hull roof stays at full height
        across the title and cuts only around the header action bay.
      </Text>
    </Panel>
  ),
};

export const FlatSurfaceHierarchy: Story = {
  parameters: {controls: {disable: true}},
  render: () => (
    <div className="nb-demo-row--lg">
      {panelSurfaceVariants.map((surface) => (
        <Panel
          key={surface}
          flat
          surface={surface}
          title={`surface="${surface}"`}
        >
          <Text component="p" variant="body3">
            Flat CSS card sharing the exact same surface, outline, size, and title scale as its
            scooped counterpart.
          </Text>
        </Panel>
      ))}
    </div>
  ),
};

export const FlatOutlineMatrix: Story = {
  parameters: {controls: {disable: true}},
  render: () => (
    <div className="nb-demo-row--lg">
      {panelSurfaceVariants.map((surface) =>
        panelOutlineVariants.map((outline) => (
          <Panel
            key={`${surface}-${outline}`}
            flat
            surface={surface}
            outline={outline}
            title={`${surface} · outline=${outline}`}
          >
            <Text component="p" variant="body3">
              Flat hierarchy container specimen.
            </Text>
          </Panel>
        ))
      )}
    </div>
  ),
};

export const AppShellComposition: Story = {
  parameters: {
    controls: {disable: true},
    docs: {
      source: {
        code: `<Panel
  surface="elevated"
  title="Bridge Console"
  headerActions={<PanelActionGroup items={headerItems} orientation="horizontal" />}
  leftSideActions={<PanelActionGroup items={navItems} orientation="vertical" />}
  footerActions={<PanelActionGroup compactMax={2} items={footerItems} orientation="horizontal" />}
>
  <Panel title="System Telemetry">
    <Panel flat title="Recent Events">
      <Text component="p" variant="body3">Auto-stepped to subtle well.</Text>
    </Panel>
  </Panel>
</Panel>`,
      },
    },
  },
  render: () => <AppShellExample/>,
};
