import {useState} from 'react';
import {
  Button,
  FlashProvider,
  Horizon,
  Input,
  Panel,
  PanelActionGroup,
  SegmentedControl,
  Select,
  Switch,
  Text,
  ThemeProvider,
  ToastProvider,
  useFlash,
  useTheme,
  useToast,
} from '../../index';
import {
  ArrowRightIcon,
  BellIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/solid';

const AppShell = () => {
  const {theme, setTheme} = useTheme();
  const {flash} = useFlash();
  const toast = useToast();

  const [name, setName] = useState('USS Enterprise');
  const [status, setStatus] = useState<string[]>(['active']);
  const [driveMode, setDriveMode] = useState('warp');
  const [shields, setShields] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const nameError =
    submitted && name.trim().length === 0 ? ['Name is required'] : undefined;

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
      description: `${name} (${driveMode.toUpperCase()}) is ${status[0] ?? 'active'}.`,
    });
  };

  return (
    <div style={{position: 'relative', paddingBottom: 'var(--nb-10)'}}>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          insetInline: 0,
          bottom: 0,
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.18,
          overflow: 'hidden',
        }}
      >
        <Horizon mode="orbital" aria-hidden="true"/>
      </div>
      <div style={{position: 'relative', zIndex: 1}}>
        <Panel
      title="Ship Status"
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
              icon: <BellIcon/>,
              iconOnly: true,
              variant: 'outlined',
              onClick: () => toast.info({title: 'No new hails', description: 'The channel is quiet.'}),
            },
          ]}
        />
      }
      leftSideActions={
        <PanelActionGroup
          orientation="vertical"
          items={[
            {id: 'search', label: 'Search', icon: <MagnifyingGlassIcon/>, iconOnly: true, variant: 'filled', rounded: 'L'},
            {id: 'settings', label: 'Settings', icon: <Cog6ToothIcon/>, iconOnly: true, rounded: 'L'},
            {id: 'help', label: 'Help', icon: <QuestionMarkCircleIcon/>, iconOnly: true, rounded: 'L'},
          ]}
        />
      }
      footerActions={
        <div className="nb-panel__bay-row">
          <Button variant="standard" size="S" text="Back"/>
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
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 'var(--nb-5)',
        }}
      >
        <Panel surface="default" outline="200">
          <Text component="h3" variant="header5">
            Ship Configuration
          </Text>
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
            indicator={<ChevronDownIcon width={16} height={16}/>}
            items={[
              {label: 'Active', value: 'active'},
              {label: 'Docked', value: 'docked'},
              {label: 'Under repair', value: 'repair'},
            ]}
            value={status}
            onValueChange={setStatus}
          />
        </Panel>

        <Panel surface="default" outline="200">
          <Text component="h3" variant="header5">
            Flight Systems
          </Text>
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
            label="Deflector shields"
            description="Keep primary perimeter active during docking"
            checked={shields}
            onCheckedChange={setShields}
          />
          <Text component="p" variant="body3">
            Feedback pairs Flash (the whole-UI blink) with Toast (the orbital LCARS capsule) —
            trigger it from the footer bay.
          </Text>
        </Panel>
      </div>
    </Panel>
      </div>
    </div>
  );
};

/**
 * Complete page recipe inside Nebula 2.0's unified sculpted `Panel`.
 * Demonstrates provider order (ThemeProvider > FlashProvider > ToastProvider),
 * sculpted header/flank/footer bays with `PanelActionGroup`, flat nested
 * hierarchy `Panel` cards, tactile hardware controls (`SegmentedControl`,
 * `Switch`), and the Flash + Toast feedback pair on submit.
 */
export const AppShellExample = () => (
  <ThemeProvider theme="light" stylePreset="apollo-ceramic">
    <FlashProvider>
      <ToastProvider placement="bottom-end">
        <AppShell/>
      </ToastProvider>
    </FlashProvider>
  </ThemeProvider>
);
