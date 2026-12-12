import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {ArrowRightIcon, ChevronDownIcon} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button';
import {FlashProvider} from '../../components/flash/FlashProvider';
import {useFlash} from '../../components/flash/flashContext';
import {ToastProvider} from '../../components/toast/Toast';
import {useToast} from '../../components/toast/toastContext';
import {Input} from '../../components/input/Input';
import {Panel} from '../../components/panel/Panel';
import {ScoopedPanel} from '../../components/scoopedPanel/ScoopedPanel';
import {SegmentedControl} from '../../components/segmentedControl/SegmentedControl';
import {Select} from '../../components/select/Select';
import {Switch} from '../../components/switch/Switch';
import {Text} from '../../components/typography/Typography';

const languages = [
  {value: 'en', label: 'English'},
  {value: 'it', label: 'Italiano'},
  {value: 'ja', label: '日本語'},
  {value: 'kl', label: 'Klingon'},
];

const themes = [
  {value: 'light', label: 'Light'},
  {value: 'dark', label: 'Dark'},
];

const chevron = <ChevronDownIcon width={16} height={16} aria-hidden="true" />;

type SettingsValues = {
  displayName: string;
  email: string;
  language: string[];
  theme: string;
  alerts: boolean;
  reports: boolean;
};

const defaultSettings: SettingsValues = {
  displayName: 'J. Kirk',
  email: 'jkirk@enterprise.fed',
  language: ['en'],
  theme: 'dark',
  alerts: true,
  reports: false,
};

const SettingsForm = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [savedSnapshot, setSavedSnapshot] = useState<SettingsValues>(defaultSettings);
  const [values, setValues] = useState<SettingsValues>(defaultSettings);
  const [saved, setSaved] = useState(false);

  const isDirty = JSON.stringify(values) !== JSON.stringify(savedSnapshot);

  const reset = () => {
    setValues(savedSnapshot);
    setSaved(false);
  };

  const save = () => {
    setSavedSnapshot(values);
    setSaved(true);
    flash('success');
    toast.success({
      title: 'Preferences saved',
      description: 'Your settings have been persisted.',
    });
  };

  return (
    <form
      className="nb-recipe-form nb-recipe-form--wide"
      onSubmit={(event) => {
        event.preventDefault();
        if (isDirty) save();
      }}
    >
      <ScoopedPanel
        tabTitle={<Text component="span" variant="header5">Preferences</Text>}
        badge={isDirty ? 'UNSAVED' : saved ? 'SAVED' : 'SYNCED'}
        footerActions={
          <div className="nb-scooped-panel__bay-row">
            <Button
              variant="standard"
              size="S"
              text="Reset"
              onClick={reset}
              disabled={!isDirty}
            />
            <Button
              type="submit"
              variant="filled"
              size="S"
              rounded="R"
              rightIcon={<ArrowRightIcon aria-hidden="true" />}
              text={saved && !isDirty ? 'Saved' : 'Save changes'}
              disabled={!isDirty}
            />
          </div>
        }
      >
        <div className="nb-recipe-fields">
          <Panel
            surface="default"
            outline="200"
            renderTitle={<Text component="h6" variant="header6">Operator Profile</Text>}
          >
            <div className="nb-recipe-fields">
              <Input
                label="Display name"
                placeholder="Your name"
                value={values.displayName}
                onChange={(event) => setValues({...values, displayName: event.target.value})}
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => setValues({...values, email: event.target.value})}
              />
              <Select
                label="Language"
                variant="standard"
                placeholder="Pick a language"
                indicator={chevron}
                items={languages}
                value={values.language}
                onValueChange={(language) => setValues({...values, language})}
                className="nb-recipe-select-full"
              />
            </div>
          </Panel>

          <Panel
            surface="default"
            outline="200"
            renderTitle={<Text component="h6" variant="header6">Interface & Alerts</Text>}
          >
            <div className="nb-recipe-fields">
              <SegmentedControl
                label="Theme"
                options={themes}
                value={values.theme}
                onValueChange={(theme) => setValues({...values, theme})}
              />
              <div className="nb-recipe-switches">
                <Switch
                  label="Receive mission alerts"
                  checked={values.alerts}
                  onCheckedChange={(checked) => setValues({...values, alerts: checked})}
                />
                <Switch
                  label="Receive weekly reports"
                  checked={values.reports}
                  onCheckedChange={(checked) => setValues({...values, reports: checked})}
                />
              </div>
            </div>
          </Panel>
        </div>
      </ScoopedPanel>
    </form>
  );
};

const meta = {
  title: 'Recipes/Settings Form',
  component: SettingsForm,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A multi-section profile & preferences editor housed in a `ScoopedPanel` with a live dirty-state badge (`SYNCED` / `UNSAVED` / `SAVED`) and sculpted half-pill `footerActions` (`Reset` + `Save changes`). Groups `Operator Profile` (`Input`, `Select variant="standard"`) and `Interface & Alerts` (`SegmentedControl`, `Switch`) into nested `Panel` (`surface="default"`) cards with paired `Flash` and `Toast` feedback.',
      },
    },
  },
} satisfies Meta<typeof SettingsForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <FlashProvider>
      <ToastProvider>
        <SettingsForm />
      </ToastProvider>
    </FlashProvider>
  ),
};
