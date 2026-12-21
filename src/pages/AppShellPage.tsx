import { useState } from 'react';
import {
  BellIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/solid';
import { Checkbox } from '../components/checkbox/Checkbox.tsx';
import { Grid } from '../components/grid/Grid.tsx';
import { Horizon } from '../components/horizon/Horizon.tsx';
import { Panel, PanelActionGroup } from '../components/panel/Panel.tsx';
import { IconButton } from '../components/button/IconButton.tsx';
import { Input } from '../components/input/Input.tsx';
import { RadioGroup } from '../components/radioGroup/RadioGroup.tsx';
import { Select } from '../components/select/Select.tsx';
import { Slider } from '../components/slider/Slider.tsx';
import { Switch } from '../components/switch/Switch.tsx';
import { SegmentedControl } from '../components/segmentedControl/SegmentedControl.tsx';
import { Text } from '../components/typography/Typography.tsx';
import { useTheme } from '../components/themeProvider/themeContext.ts';
import { useToast } from '../components/toast/toastContext.ts';
import { useBreakpoint } from '../hook/useBreakpoint.ts';

/**
 * Dev-app App Shell page built on Nebula 2.0's unified `Panel` (sculpted hull
 * + flat nested hierarchy surfaces) and tactile hardware controls.
 */
export const AppShellPage = () => {
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const { isMobile } = useBreakpoint();

  const [name, setName] = useState('USS Enterprise');
  const [status, setStatus] = useState<string[]>(['active']);
  const [driveMode, setDriveMode] = useState('warp');
  const [shields, setShields] = useState(true);
  const [reactorOutput, setReactorOutput] = useState(74);
  const [autoTrim, setAutoTrim] = useState(true);
  const [sectorHeading, setSectorHeading] = useState('SECTOR 001 // SOL');
  const [trajectory, setTrajectory] = useState<string | null>('orbital');
  const [submitted] = useState(false);

  const nameError =
    submitted && name.trim().length === 0 ? ['Ship name is required'] : undefined;

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <Horizon mode="orbital" backdrop />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <Panel
          surface="elevated"
          outline={isMobile ? '50' : undefined}
          title="Ship Status"
          style={isMobile ? undefined : { flex: 1, minHeight: 0 }}
          headerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'theme',
                  label: theme === 'light' ? 'Dark' : 'Light',
                  onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
                },
                {
                  id: 'alerts',
                  label: 'Notifications',
                  icon: <BellIcon />,
                  iconOnly: true,
                  variant: 'outlined',
                  onClick: () => toast.info({ title: 'No new hails', description: 'The channel is quiet.' }),
                },
              ]}
            />
          }
          leftSideActions={
            <PanelActionGroup
              orientation="vertical"
              items={[
                { id: 'search', label: 'Search', icon: <MagnifyingGlassIcon />, iconOnly: true, variant: 'filled', rounded: 'L' },
                { id: 'settings', label: 'Settings', icon: <Cog6ToothIcon />, iconOnly: true, rounded: 'L' },
                { id: 'help', label: 'Help', icon: <QuestionMarkCircleIcon />, iconOnly: true, rounded: 'L' },
              ]}
            />
          }
        /* footerActions={
          <PanelActionGroup
            compactMax={2}
            items={[
              {
                id: 'reset',
                label: 'Reset',
                variant: 'outlined',
                onClick: () => {
                  setName('USS Enterprise');
                  setStatus(['active']);
                  setDriveMode('warp');
                  setShields(true);
                  setSubmitted(false);
                },
              },
              {
                id: 'save',
                label: 'Save changes',
                variant: 'filled',
                rightIcon: <ArrowRightIcon />,
                onClick: save,
              },
            ]}
          />
        } */
        >
          <Grid columns="auto-fit" minColumn="M" fullHeight>
            <Panel title="Ship Configuration">
              <Input
                label="Ship name"
                placeholder="NCC-1701"
                isRequired
                fullWidth
                value={name}
                onChange={(event) => setName(event.target.value)}
                errors={nameError}
              />
              <Select
                label="Operational status"
                variant="standard"
                placeholder="Pick a status"
                indicator={<ChevronDownIcon width={16} height={16} />}
                items={[
                  { label: 'Active', value: 'active' },
                  { label: 'Docked', value: 'docked' },
                  { label: 'Under repair', value: 'repair' },
                ]}
                value={status}
                onValueChange={setStatus}
              />
            </Panel>

            <Panel title="Flight Systems">
              <SegmentedControl
                label="Propulsion mode"
                value={driveMode}
                onValueChange={setDriveMode}
                options={[
                  { value: 'dock', label: 'Dock' },
                  { value: 'impulse', label: 'Impulse' },
                  { value: 'warp', label: 'Warp' },
                ]}
              />
              <Switch
                label="Deflector shields active"
                description="Keep hull perimeter online during orbital maneuvers"
                checked={shields}
                onCheckedChange={setShields}
              />
              <Panel flat>
                <Text component="span" variant="caption" className="nb-lab__eyebrow">
                  VALIDATION CHECK
                </Text>
                <Text component="p" variant="body3" className="nb-app__brand-sub">
                  Clear the ship name and click Save changes to verify paired Flash + LCARS Elbow
                  Toast validation feedback.
                </Text>
              </Panel>
            </Panel>

            <Panel
              title="Power & Reactor Bus"
              headerActions={
                <IconButton
                  size="S"
                  variant="outlined"
                  rounded="R"
                  icon={<Cog6ToothIcon />}
                  aria-label="Calibrate reactor"
                  onClick={() => toast.info({ title: 'Reactor bus calibrated' })}
                />
              }
            >
              <Slider
                label="Warp core output"
                value={reactorOutput}
                onValueChange={setReactorOutput}
                min={0}
                max={100}
                step={5}
                unit="%"
              />
              <Checkbox
                label="Automatic plasma manifold trim"
                checked={autoTrim}
                onCheckedChange={(v) => setAutoTrim(v === true)}
              />
            </Panel>

            <Panel flat title="Navigation & Waypoints">
              <Input
                label="Sector heading"
                fullWidth
                value={sectorHeading}
                onChange={(event) => setSectorHeading(event.target.value)}
              />
              <RadioGroup
                label="Approach profile"
                orientation="horizontal"
                value={trajectory}
                onValueChange={setTrajectory}
                items={[
                  { value: 'orbital', label: 'Orbital' },
                  { value: 'direct', label: 'Direct' },
                  { value: 'drift', label: 'Ballistic' },
                ]}
              />
            </Panel>

            <Panel flat title="Bridge Log">
              <Panel flat>
                <Text component="span" variant="caption" className="nb-lab__eyebrow">
                  TELEMETRY · RECENT EVENTS
                </Text>
                <Text component="p" variant="body3">
                  04:12 UTC — Subspace relay synchronized across Relay 09 and Deep Space Buoy 4.
                </Text>
                <Text component="p" variant="body3">
                  04:08 UTC — Deflector perimeter verified nominal at 101.3 kPa airlock seal.
                </Text>
                <Text component="p" variant="body3">
                  03:55 UTC — Orbital burn circularized at 420 km apogee without drift variance.
                </Text>
              </Panel>
            </Panel>
          </Grid>
        </Panel>
      </div>
    </div>
  );
};
