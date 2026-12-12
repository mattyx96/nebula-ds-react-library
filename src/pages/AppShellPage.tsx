import {useState} from 'react';
import {
  ArrowRightIcon,
  BellIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/solid';
import {ScoopActionGroup, ScoopedPanel} from '../components/scoopedPanel/ScoopedPanel.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {Button} from '../components/button/Button.tsx';
import {Input} from '../components/input/Input.tsx';
import {Select} from '../components/select/Select.tsx';
import {Switch} from '../components/switch/Switch.tsx';
import {SegmentedControl} from '../components/segmentedControl/SegmentedControl.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {useTheme} from '../components/themeProvider/themeContext.ts';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';

/**
 * Dev-app App Shell page built on Nebula 2.0's `ScoopedPanel` and tactile
 * hardware controls, inheriting the root ThemeProvider, FlashProvider, and
 * ToastProvider.
 */
export const AppShellPage = () => {
  const {theme, setTheme} = useTheme();
  const {flash} = useFlash();
  const toast = useToast();

  const [name, setName] = useState('USS Enterprise');
  const [status, setStatus] = useState<string[]>(['active']);
  const [driveMode, setDriveMode] = useState('warp');
  const [shields, setShields] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const nameError =
    submitted && name.trim().length === 0 ? ['Ship name is required'] : undefined;

  const save = () => {
    setSubmitted(true);
    if (name.trim().length === 0) {
      flash('error');
      toast.error({title: 'Cannot save', description: 'Check the highlighted fields.'});
      return;
    }
    flash('success');
    toast.success({
      title: 'Changes saved',
      description: `${name} (${driveMode.toUpperCase()}) is ${status[0] ?? 'active'} (${shields ? 'shields up' : 'shields down'}).`,
    });
  };

  return (
    <ScoopedPanel
      tabTitle={<Text component="span" variant="header5">Ship status</Text>}
      badge={status[0]?.toUpperCase() ?? 'ACTIVE'}
      headerActions={
        <ScoopActionGroup
          items={[
            {
              id: 'theme',
              label: theme === 'light' ? 'Dark' : 'Light',
              onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
            },
            {
              id: 'alerts',
              label: 'Notifications',
              icon: <BellIcon/>,
              iconOnly: true,
              variant: 'outlined',
              onClick: () => toast.info({title: 'No new hails', description: 'The channel is quiet.'}),
            },
          ]}
        />
      }
      leftSideActions={
        <ScoopActionGroup
          orientation="vertical"
          items={[
            {id: 'search', label: 'Search', icon: <MagnifyingGlassIcon/>, iconOnly: true, variant: 'filled', rounded: 'L'},
            {id: 'settings', label: 'Settings', icon: <Cog6ToothIcon/>, iconOnly: true, rounded: 'L'},
            {id: 'help', label: 'Help', icon: <QuestionMarkCircleIcon/>, iconOnly: true, rounded: 'L'},
          ]}
        />
      }
      footerActions={
        <div className="nb-scooped-panel__bay-row">
          <Button
            variant="standard"
            size="S"
            text="Reset"
            onClick={() => {
              setName('USS Enterprise');
              setStatus(['active']);
              setDriveMode('warp');
              setShields(true);
              setSubmitted(false);
            }}
          />
          <Button
            variant="filled"
            size="S"
            rounded="R"
            text="Save changes"
            rightIcon={<ArrowRightIcon/>}
            onClick={save}
          />
        </div>
      }
    >
      <Panel
        outline="500"
        round="lg"
        className="nb-demo-w-full"
        renderTitle={<Text component="h2" variant="header6">Ship configuration</Text>}
      >
        <div className="nb-recipe-fields">
          <Input
            label="Ship name"
            placeholder="NCC-1701"
            isRequired
            value={name}
            onChange={(event) => setName(event.target.value)}
            errors={nameError}
          />
          <Select
            label="Status"
            placeholder="Pick a status"
            indicator={<ChevronDownIcon width={16} height={16}/>}
            items={[
              {label: 'Active', value: 'active'},
              {label: 'Docked', value: 'docked'},
              {label: 'Under repair', value: 'repair'},
            ]}
            value={status}
            onValueChange={setStatus}
          />
          <SegmentedControl
            label="Propulsion mode"
            value={driveMode}
            onValueChange={setDriveMode}
            options={[
              {value: 'dock', label: 'Dock'},
              {value: 'impulse', label: 'Impulse'},
              {value: 'warp', label: 'Warp'},
            ]}
          />
          <Switch
            label="Deflector shields active"
            description="Keep hull perimeter online during orbital maneuvers"
            checked={shields}
            onCheckedChange={setShields}
          />
          <Text component="p" variant="body3">
            Feedback pairs Flash (the whole-UI blink) with Toast (the orbital LCARS capsule) — clear
            the ship name and click Save changes to test error feedback, or keep it filled for
            success.
          </Text>
        </div>
      </Panel>
    </ScoopedPanel>
  );
};
