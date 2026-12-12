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
import {ScoopActionGroup, ScoopedPanel} from '../ScoopedPanel.tsx';
import {Text} from '../../typography/Typography.tsx';
import {AppShellExample} from '../../../../examples/app-shell/AppShellExample.tsx';

const meta = {
  title: 'Components/ScoopedPanel',
  component: ScoopedPanel,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'The unified sculpted SVG hull container that replaces legacy `FramePanel` and `FrameConnector`.',
          'Carves continuous negative-space coves for titles (`outside` by default, or `inside`), top-right header bays, independent left and right lateral flanks, and footer action bays — all sharing a single uniform compass radius (`--nb-scoop-base-r` or `cornerRadius`).',
          'Pair with `ScoopActionGroup` for automatic responsive three-dots overflow menus on compact widths and guaranteed LCARS pill / half-pill horizontal button stacking.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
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
    accentBorder: {control: 'boolean'},
    children: {control: false},
    tabTitle: {control: false},
    headerActions: {control: false},
    leftSideActions: {control: false},
    rightSideActions: {control: false},
    footerActions: {control: false},
  },
  args: {
    titlePlacement: 'outside',
    footerAlign: 'right',
    accentBorder: false,
    dockGap: 12,
    badge: 'TELEMETRY',
    children: null,
  },
} satisfies Meta<typeof ScoopedPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <ScoopedPanel
      {...args}
      tabTitle={<Text component="span" variant="header5">Nebula Command</Text>}
      headerActions={
        <ScoopActionGroup
          items={[
            {id: 'alerts', label: 'Alerts', icon: <BellIcon/>, iconOnly: true},
            {id: 'share', label: 'Share', icon: <ShareIcon/>},
            {id: 'export', label: 'Export', icon: <ArrowDownTrayIcon/>, variant: 'outlined'},
          ]}
        />
      }
      leftSideActions={
        <ScoopActionGroup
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
        <ScoopActionGroup
          orientation="vertical"
          items={[
            {id: 'bookmark', label: 'Bookmark', icon: <BookmarkIcon/>, iconOnly: true, rounded: 'R'},
            {id: 'discard', label: 'Discard', icon: <TrashIcon/>, iconOnly: true, rounded: 'R'},
          ]}
        />
      }
      footerActions={
        <ScoopActionGroup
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
        coves, and compliant half-pill (`- - &gt;`) horizontal button stacks.
      </Text>
    </ScoopedPanel>
  ),
};

export const InsideTitle: Story = {
  render: (args) => (
    <ScoopedPanel
      {...args}
      titlePlacement="inside"
      tabTitle={<Text component="span" variant="header5">Inside Roof Title</Text>}
      headerActions={
        <ScoopActionGroup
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
    </ScoopedPanel>
  ),
};

export const AppShellComposition: Story = {
  render: () => <AppShellExample/>,
};
