import {useState} from 'react';
import {
  Bars3Icon,
  BellIcon,
  Cog6ToothIcon,
  MoonIcon,
  ShieldCheckIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  SunIcon,
} from '@heroicons/react/24/solid';
import {
  Button,
  Grid,
  GridItem,
  IconButton,
  Input,
  Panel,
  PanelActionGroup,
  SegmentedControl,
  Sheet,
  Slider,
  Switch,
  Text,
  useFlash,
  useSound,
  useTheme,
  useToast,
} from '../../index';

const NAV_ITEMS = [
  {value: 'overview', label: 'Overview', text: 'Overview'},
  {value: 'systems', label: 'Systems', text: 'Systems'},
  {value: 'dispatch', label: 'Dispatch', text: 'Dispatch'},
  {value: 'logs', label: 'Logs', text: 'Logs'},
];

const METRICS = [
  {id: 'hull', title: 'Hull Integrity', value: '99.4%', note: 'All composite seals nominal'},
  {id: 'power', title: 'Bus Reserve', value: '84%', note: 'Solar array peak alignment'},
  {id: 'comms', title: 'Relay Latency', value: '142 ms', note: 'Deep-space uplink locked'},
  {id: 'crew', title: 'Airlock Cycles', value: '06', note: 'Last check 14 min ago'},
];

/**
 * Document-scrolling Ops Dashboard example:
 * - Normal page scrolling (no fixed-height scrolling Panel viewport lock).
 * - Sticky top navbar with a crisp divider and mobile burger Sheet.
 * - Scooped Panels wherever titles or actions are docked.
 * - Primary color reserved strictly for the single primary form submit action.
 */
export const OpsDashboardExample = () => {
  const {theme, setTheme} = useTheme();
  const sound = useSound();
  const {flash} = useFlash();
  const toast = useToast();

  const [section, setSection] = useState('overview');
  const [filter, setFilter] = useState('all');
  const [autoRelay, setAutoRelay] = useState(true);
  const [telemetryAlerts, setTelemetryAlerts] = useState(false);
  const [throttle, setThrottle] = useState(65);
  const [dispatchNote, setDispatchNote] = useState('');

  const handleDispatch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!dispatchNote.trim()) {
      flash('error');
      toast.error({
        title: 'Dispatch empty',
        description: 'Enter a mission directive before transmitting.',
      });
      return;
    }
    flash('success');
    toast.success({
      title: 'Directive transmitted',
      description: dispatchNote.trim(),
    });
    setDispatchNote('');
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--nb-6)',
        backgroundColor: 'var(--nb-background-primary)',
        paddingBottom: 'var(--nb-8)',
      }}
    >
      {/* Top Navbar with divider + responsive mobile burger Sheet */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--nb-4)',
          padding: 'var(--nb-4) var(--nb-5)',
          backgroundColor: 'var(--nb-paper-background-primary)',
          borderBottom: 'var(--nb-border-0-5) solid var(--nb-background-accent-200)',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 'var(--nb-4)'}}>
          <Sheet
            items={NAV_ITEMS}
            iconOnly
            icon={<Bars3Icon aria-hidden="true" />}
            variant="standard"
            size="S"
            triggerAriaLabel="Open navigation menu"
            title="Navigation"
            description="Jump to an operations section"
            onSelect={(value) => setSection(value)}
          />
          <div style={{display: 'flex', flexDirection: 'column'}}>
            <Text component="span" variant="header5">
              Aegis Ops
            </Text>
            <Text component="span" variant="caption">
              SECTOR_04 // {section.toUpperCase()}
            </Text>
          </div>
        </div>

        <nav
          aria-label="Primary"
          style={{display: 'flex', alignItems: 'center', gap: 'var(--nb-2)'}}
        >
          <IconButton
            size="S"
            variant="standard"
            rounded="L"
            icon={
              sound.enabled ? (
                <SpeakerWaveIcon aria-hidden="true" />
              ) : (
                <SpeakerXMarkIcon aria-hidden="true" />
              )
            }
            tooltip={sound.enabled ? 'Mute hardware audio' : 'Enable hardware audio'}
            onClick={() => sound.setEnabled(!sound.enabled)}
          />
          <IconButton
            size="S"
            variant="standard"
            icon={
              theme === 'dark' ? (
                <SunIcon aria-hidden="true" />
              ) : (
                <MoonIcon aria-hidden="true" />
              )
            }
            tooltip={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          />
          <IconButton
            size="S"
            variant="standard"
            icon={<BellIcon aria-hidden="true" />}
            tooltip="View alerts"
            onClick={() =>
              toast.info({
                title: 'All relays nominal',
                description: 'No active warnings in Sector 04.',
              })
            }
          />
          <IconButton
            size="S"
            variant="standard"
            rounded="R"
            icon={<Cog6ToothIcon aria-hidden="true" />}
            tooltip="Station preferences"
          />
        </nav>
      </header>

      {/* Main document-scrolling content */}
      <main
        style={{
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 var(--nb-5)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--nb-6)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--nb-4)',
          }}
        >
          <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-1)'}}>
            <Text component="h1" variant="header3">
              Flight Deck Status
            </Text>
            <Text component="p" variant="body3">
              Normal document-scrolling workspace using scooped Panels and clean-room hierarchy.
            </Text>
          </div>
          <SegmentedControl
            options={[
              {value: 'all', label: 'All'},
              {value: 'active', label: 'Active'},
              {value: 'archived', label: 'Archived'},
            ]}
            value={filter}
            onValueChange={setFilter}
          />
        </div>

        {/* Metrics row */}
        <Grid columns={{base: 1, sm: 2, lg: 4}} gap={5}>
          {METRICS.map((metric) => (
            <Panel key={metric.id} surface="default" title={metric.title}>
              <Text component="span" variant="header2">
                {metric.value}
              </Text>
              <Text component="p" variant="body4">
                {metric.note}
              </Text>
            </Panel>
          ))}
        </Grid>

        {/* Controls + Dispatch Form */}
        <Grid columns={{base: 1, md: 12}} gap={6} align="start">
          <GridItem colSpan={{base: 1, md: 7}}>
            <Panel
              surface="elevated"
              title="Environmental Controls"
              headerActions={
                <PanelActionGroup
                  items={[
                    {
                      id: 'verify',
                      label: 'Run check',
                      icon: <ShieldCheckIcon aria-hidden="true" />,
                      variant: 'standard',
                      onClick: () =>
                        toast.info({
                          title: 'Diagnostics complete',
                          description: `Throttle set to ${throttle}% (${filter} scope).`,
                        }),
                    },
                  ]}
                />
              }
            >
              <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)'}}>
                <Switch
                  label="Auto-relay telemetry"
                  description="Forward station logs on scheduled orbital windows."
                  checked={autoRelay}
                  onCheckedChange={setAutoRelay}
                />
                <Switch
                  label="Critical alert chimes"
                  description="Emit subtle hardware cues when thresholds are crossed."
                  checked={telemetryAlerts}
                  onCheckedChange={setTelemetryAlerts}
                />
                <Slider
                  label="Coolant circulation"
                  value={throttle}
                  stops={[25, 50, 75, 100]}
                  onValueChange={setThrottle}
                />
              </div>
            </Panel>
          </GridItem>

          <GridItem colSpan={{base: 1, md: 5}}>
            <Panel
              as="form"
              onSubmit={handleDispatch}
              surface="default"
              title="Quick Dispatch"
              footerActions={
                <PanelActionGroup
                  items={[
                    {
                      id: 'clear',
                      label: 'Clear',
                      variant: 'standard',
                      onClick: () => setDispatchNote(''),
                    },
                    {
                      id: 'transmit',
                      label: 'Transmit',
                      type: 'submit',
                      variant: 'filled',
                    },
                  ]}
                />
              }
            >
              <Input
                label="Directive"
                placeholder="Hold orbital inclination at 28.5°"
                value={dispatchNote}
                onChange={(e) => setDispatchNote(e.target.value)}
              />
              <Text component="p" variant="body4">
                Primary safety-orange emphasis is reserved strictly for this submit action.
              </Text>
            </Panel>
          </GridItem>
        </Grid>

        {/* Scrollable activity log */}
        <Panel
          surface="default"
          title="Recent Telemetry Log"
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'export',
                  label: 'Export CSV',
                  variant: 'standard',
                  onClick: () =>
                    toast.info({
                      title: 'Export queued',
                      description: 'Telemetry CSV snapshot prepared.',
                    }),
                },
              ]}
            />
          }
        >
          <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-3)'}}>
            {[
              '14:22 UTC — Solar wing trim adjusted (+1.4°)',
              '14:08 UTC — Habitat pressure verified at 101.3 kPa',
              '13:55 UTC — Subspace beacon handshake confirmed',
              '13:41 UTC — Thermal loop B switched to standby',
              '13:18 UTC — Crew manifest synchronized with orbital hub',
            ].map((entry) => (
              <Panel key={entry} flat surface="subtle" outline="200">
                <Text component="span" variant="caption">
                  {entry}
                </Text>
              </Panel>
            ))}
          </div>
          <div style={{display: 'flex', justifyContent: 'flex-end'}}>
            <Button
              variant="text"
              size="S"
              text="Load older entries"
              tooltip="Fetch archived mission logs"
              onClick={() =>
                toast.info({
                  title: 'Archive synced',
                  description: 'Showing latest 5 records.',
                })
              }
            />
          </div>
        </Panel>
      </main>
    </div>
  );
};
