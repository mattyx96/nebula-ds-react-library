import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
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
import {Button} from '../../components/button/Button';
import {FlashProvider} from '../../components/flash/FlashProvider';
import {useFlash} from '../../components/flash/flashContext';
import {Input} from '../../components/input/Input';
import {Panel} from '../../components/panel/Panel';
import {
  ScoopActionGroup,
  ScoopedPanel,
  type ScoopFooterAlign,
  type ScoopTitlePlacement,
} from '../../components/scoopedPanel/ScoopedPanel';
import {SegmentedControl} from '../../components/segmentedControl/SegmentedControl';
import {Slider} from '../../components/slider/Slider';
import {Switch} from '../../components/switch/Switch';
import {ToastProvider} from '../../components/toast/Toast';
import {useToast} from '../../components/toast/toastContext';
import {Text} from '../../components/typography/Typography';
import {AppShellExample} from '../../../examples/app-shell/AppShellExample';

type DeckId = 'telemetry' | 'propulsion' | 'navigation' | 'config';

type ScoopedWorkspaceProps = {
  /** Controls whether the title sits outside the hull in a carved cove (`'outside'`) or inside the hull roof (`'inside'`). */
  titlePlacement?: ScoopTitlePlacement;
  /** Which bottom corner hosts the sculpted footer action bay. */
  footerAlign?: ScoopFooterAlign;
  /** Emphasizes the continuous SVG hull border in `--nb-primary-500`. */
  accentBorder?: boolean;
};

const deckMeta: Record<DeckId, {title: string; badge: string; summary: string}> = {
  telemetry: {
    title: 'Telemetry Console',
    badge: 'LIVE · DECK 01',
    summary: 'Real-time subspace sensor relay and orbital burn calibration.',
  },
  propulsion: {
    title: 'Propulsion Bay',
    badge: 'NOMINAL · DECK 02',
    summary: 'Warp core power allocation, impulse trim, and containment locks.',
  },
  navigation: {
    title: 'Astrogation',
    badge: 'COURSE LOCK · DECK 03',
    summary: 'Waypoint coordinates, deflector sweep, and autopilot heading.',
  },
  config: {
    title: 'Bridge Config',
    badge: 'STANDBY · DECK 04',
    summary: 'Station alert routing, comms encryption, and operator overrides.',
  },
};

const ScoopedWorkspace = ({
  titlePlacement = 'outside',
  footerAlign = 'right',
  accentBorder = false,
}: ScoopedWorkspaceProps) => {
  const {flash} = useFlash();
  const toast = useToast();

  const [activeDeck, setActiveDeck] = useState<DeckId>('telemetry');
  const [driveMode, setDriveMode] = useState('impulse');
  const [reactorOutput, setReactorOutput] = useState(72);
  const [shieldsUp, setShieldsUp] = useState(true);
  const [autoTrim, setAutoTrim] = useState(false);
  const [beaconCode, setBeaconCode] = useState('NCC-1701-D');
  const [bookmarked, setBookmarked] = useState(false);

  const deck = deckMeta[activeDeck];

  const handleCommit = () => {
    if (!beaconCode.trim()) {
      flash('error');
      toast.error({
        title: 'Missing beacon ID',
        description: 'Enter a valid transponder identifier before committing.',
      });
      return;
    }
    flash('success');
    toast.success({
      title: `${deck.title} updated`,
      description: `${driveMode.toUpperCase()} · ${reactorOutput}% output · Beacon ${beaconCode}.`,
    });
  };

  const handleReset = () => {
    setDriveMode('impulse');
    setReactorOutput(72);
    setShieldsUp(true);
    setAutoTrim(false);
    setBeaconCode('NCC-1701-D');
    toast.info({
      title: 'Defaults restored',
      description: 'Console controls returned to baseline telemetry values.',
    });
  };

  return (
    <div className="nb-recipe-workspace">
      <ScoopedPanel
        titlePlacement={titlePlacement}
        footerAlign={footerAlign}
        accentBorder={accentBorder}
        tabTitle={<Text component="span" variant="header5">{deck.title}</Text>}
        badge={deck.badge}
        headerActions={
          <ScoopActionGroup
            items={[
              {
                id: 'alerts',
                label: 'Alerts',
                icon: <BellIcon aria-hidden="true" />,
                iconOnly: true,
                onClick: () =>
                  toast.info({title: 'All clear', description: 'Zero active bridge alerts.'}),
              },
              {
                id: 'share',
                label: 'Share',
                icon: <ShareIcon aria-hidden="true" />,
                onClick: () =>
                  toast.info({
                    title: 'Snapshot link copied',
                    description: `Deck ${activeDeck.toUpperCase()} state ready to share.`,
                  }),
              },
              {
                id: 'export',
                label: 'Export',
                icon: <ArrowDownTrayIcon aria-hidden="true" />,
                variant: 'outlined',
                onClick: () =>
                  toast.success({
                    title: 'Log exported',
                    description: `${beaconCode} telemetry bundle downloaded.`,
                  }),
              },
            ]}
          />
        }
        leftSideActions={
          <ScoopActionGroup
            orientation="vertical"
            items={[
              {
                id: 'telemetry',
                label: 'Telemetry',
                icon: <SignalIcon aria-hidden="true" />,
                iconOnly: true,
                variant: activeDeck === 'telemetry' ? 'filled' : 'standard',
                rounded: 'L',
                onClick: () => setActiveDeck('telemetry'),
              },
              {
                id: 'propulsion',
                label: 'Propulsion',
                icon: <CpuChipIcon aria-hidden="true" />,
                iconOnly: true,
                variant: activeDeck === 'propulsion' ? 'filled' : 'standard',
                rounded: 'L',
                onClick: () => setActiveDeck('propulsion'),
              },
              {
                id: 'navigation',
                label: 'Navigation',
                icon: <GlobeAltIcon aria-hidden="true" />,
                iconOnly: true,
                variant: activeDeck === 'navigation' ? 'filled' : 'standard',
                rounded: 'L',
                onClick: () => setActiveDeck('navigation'),
              },
              {
                id: 'config',
                label: 'Config',
                icon: <Cog6ToothIcon aria-hidden="true" />,
                iconOnly: true,
                variant: activeDeck === 'config' ? 'filled' : 'standard',
                rounded: 'L',
                onClick: () => setActiveDeck('config'),
              },
            ]}
          />
        }
        rightSideActions={
          <ScoopActionGroup
            orientation="vertical"
            items={[
              {
                id: 'bookmark',
                label: bookmarked ? 'Remove bookmark' : 'Bookmark deck',
                icon: <BookmarkIcon aria-hidden="true" />,
                iconOnly: true,
                variant: bookmarked ? 'filled' : 'standard',
                rounded: 'R',
                onClick: () => {
                  setBookmarked((prev) => !prev);
                  toast.info({
                    title: bookmarked ? 'Bookmark removed' : 'Deck bookmarked',
                    description: `${deck.title} ${bookmarked ? 'unpinned' : 'pinned to quick access'}.`,
                  });
                },
              },
              {
                id: 'clear-logs',
                label: 'Clear buffer',
                icon: <TrashIcon aria-hidden="true" />,
                iconOnly: true,
                rounded: 'R',
                onClick: () =>
                  toast.warning({
                    title: 'Buffer cleared',
                    description: 'Local telemetry ring buffer purged.',
                  }),
              },
            ]}
          />
        }
        footerActions={
          <ScoopActionGroup
            stackShape={footerAlign === 'left' ? 'half-left' : 'half-right'}
            items={[
              {
                id: 'discard',
                label: 'Discard',
                icon: <TrashIcon aria-hidden="true" />,
                onClick: handleReset,
              },
              {
                id: 'reset',
                label: 'Reset',
                onClick: handleReset,
              },
              {
                id: 'commit',
                label: 'Commit',
                icon: <ArrowRightIcon aria-hidden="true" />,
                variant: 'filled',
                onClick: handleCommit,
              },
            ]}
          />
        }
      >
        <div className="nb-demo-col">
          <Text component="p" variant="body2">
            {deck.summary}
          </Text>

          <div className="nb-recipe-grid">
            <Panel
              surface="default"
              outline="200"
              renderTitle={<Text component="h6" variant="header6">Propulsion & Trim</Text>}
            >
              <div className="nb-recipe-fields">
                <SegmentedControl
                  label="Drive mode"
                  value={driveMode}
                  onValueChange={setDriveMode}
                  options={[
                    {value: 'dock', label: 'Dock'},
                    {value: 'impulse', label: 'Impulse'},
                    {value: 'warp', label: 'Warp'},
                  ]}
                />
                <Slider
                  label="Reactor output"
                  min={0}
                  max={100}
                  step={2}
                  value={reactorOutput}
                  onValueChange={setReactorOutput}
                  unit="%"
                  stops={[0, 25, 50, 75, 100]}
                />
              </div>
            </Panel>

            <Panel
              surface="default"
              outline="200"
              renderTitle={<Text component="h6" variant="header6">Station Safeguards</Text>}
            >
              <div className="nb-recipe-fields">
                <div className="nb-recipe-switches">
                  <Switch
                    label="Deflector shields"
                    checked={shieldsUp}
                    onCheckedChange={setShieldsUp}
                  />
                  <Switch
                    label="Auto orbital trim"
                    checked={autoTrim}
                    onCheckedChange={setAutoTrim}
                  />
                </div>
                <Input
                  label="Transponder beacon"
                  placeholder="NCC-1701-D"
                  value={beaconCode}
                  onChange={(event) => setBeaconCode(event.target.value)}
                  clearable
                  onClear={() => setBeaconCode('')}
                  action={
                    <Button
                      size="M"
                      variant="standard"
                      rounded="R"
                      text="Ping"
                      onClick={() =>
                        toast.info({
                          title: 'Beacon acknowledged',
                          description: `Transponder ${beaconCode || 'UNKNOWN'} responded in 14 ms.`,
                        })
                      }
                    />
                  }
                />
              </div>
            </Panel>
          </div>
        </div>
      </ScoopedPanel>
    </div>
  );
};

const meta = {
  title: 'Recipes/Scooped Workspace',
  component: ScoopedWorkspace,
  tags: ['autodocs', '!dev'],
  argTypes: {
    titlePlacement: {
      control: {type: 'inline-radio'},
      options: ['outside', 'inside'],
    },
    footerAlign: {
      control: {type: 'inline-radio'},
      options: ['right', 'left'],
    },
    accentBorder: {control: 'boolean'},
  },
  args: {
    titlePlacement: 'outside',
    footerAlign: 'right',
    accentBorder: false,
  },
  parameters: {
    docs: {
      description: {
        component: [
          'The canonical Nebula 2.0 page composition built around `ScoopedPanel` and `ScoopActionGroup`.',
          'Demonstrates how to wire an outer sculpted SVG hull with an outside or inside roof title, top-right header actions, independent left navigation and right utility flanks, uniform-radius nested `Panel` hierarchy cards (`surface="default"` + `outline="200"`), tactile controls (`SegmentedControl`, `Slider`, `Switch`, LCARS stacked `Input`), and compliant half-pill footer actions (`- - >` / `< - -`) paired with `Flash` and `Toast` feedback.',
          'Resize the canvas below 560 px to see `ScoopActionGroup` automatically collapse secondary actions into a three-dots overflow `Menu` / mobile `Sheet`.',
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof ScoopedWorkspace>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FlashProvider>
      <ToastProvider>
        <ScoopedWorkspace {...args} />
      </ToastProvider>
    </FlashProvider>
  ),
};

export const InsideRoofTitle: Story = {
  args: {
    titlePlacement: 'inside',
  },
  render: (args) => (
    <FlashProvider>
      <ToastProvider>
        <ScoopedWorkspace {...args} />
      </ToastProvider>
    </FlashProvider>
  ),
};

export const AppShell: Story = {
  parameters: {
    controls: {disable: true},
    docs: {
      description: {
        story:
          'Full-page app shell composition (`examples/app-shell/AppShellExample.tsx`) combining `ThemeProvider`, `FlashProvider`, `ToastProvider`, `ScoopedPanel`, `Panel` surface hierarchy, `Select` (`variant="standard"`), `SegmentedControl`, and `Switch`.',
      },
    },
  },
  render: () => <AppShellExample />,
};
