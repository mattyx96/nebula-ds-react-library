import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';
import {FlashProvider} from '../FlashProvider.tsx';
import {useFlash} from '../flashContext.ts';
import {ToastProvider} from '../../toast/Toast.tsx';
import {useToast} from '../../toast/toastContext.ts';
import {Button} from '../../button/Button.tsx';
import {Grid} from '../../grid/Grid.tsx';
import {Input} from '../../input/Input.tsx';
import {Panel} from '../../panel/Panel.tsx';
import {SegmentedControl} from '../../segmentedControl/SegmentedControl.tsx';
import {Switch} from '../../switch/Switch.tsx';
import {Text} from '../../typography/Typography.tsx';

const InteractiveConsoleDemo = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [repeats, setRepeats] = useState('2');
  const [duration, setDuration] = useState('100');
  const [pairToast, setPairToast] = useState(true);

  const trigger = (tone: 'error' | 'success') => {
    const opts = {repeats: Number(repeats), duration: Number(duration)};
    flash(tone, opts);
    if (pairToast) {
      if (tone === 'error') {
        toast.error({
          title: 'Alert pulse triggered',
          description: `${opts.repeats}× blink at ${opts.duration}ms cadence.`,
        });
      } else {
        toast.success({
          title: 'Signal acknowledged',
          description: `${opts.repeats}× blink at ${opts.duration}ms cadence.`,
        });
      }
    }
  };

  return (
    <div className="nb-recipe-col">
      <Panel
        title="Bridge Alert Console"
        footerActions={
          <div className="nb-panel__bay-row">
            <Button
              size="S"
              variant="outlined"
              leftIcon={<ExclamationTriangleIcon aria-hidden="true" />}
              text="Flash error"
              onClick={() => trigger('error')}
            />
            <Button
              size="S"
              variant="filled"
              rounded="R"
              leftIcon={<CheckCircleIcon aria-hidden="true" />}
              text="Flash success"
              onClick={() => trigger('success')}
            />
          </div>
        }
      >
        <Text component="p" variant="body2">
          Trigger a whole-UI token blink: the sculpted <code>Panel</code> hull, tab dot, nested
          surface, segmented rail, switch, and buttons all shift hue together while keeping
          contrast intact.
        </Text>

        <Panel surface="default" outline="200">
          <Grid columns="auto-fit" minColumn="S" gap={5}>
            <SegmentedControl
              label="Repeats"
              value={repeats}
              onValueChange={setRepeats}
              options={[
                {value: '1', label: '1×'},
                {value: '2', label: '2×'},
                {value: '3', label: '3×'},
              ]}
            />
            <SegmentedControl
              label="Phase duration"
              value={duration}
              onValueChange={setDuration}
              options={[
                {value: '80', label: '80ms'},
                {value: '100', label: '100ms'},
                {value: '180', label: '180ms'},
              ]}
            />
          </Grid>
          <div className="nb-recipe-divider">
            <Switch
              label="Pair with LCARS Toast"
              description="Recommended: Flash is the ambient feel, Toast carries the message."
              checked={pairToast}
              onCheckedChange={setPairToast}
            />
          </div>
        </Panel>
      </Panel>
    </div>
  );
};

const FormValidationDemo = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const error =
    submitted && code.trim().toUpperCase() !== 'OMEGA-7'
      ? ['Enter authorization code OMEGA-7 (or leave blank to trigger error flash).']
      : undefined;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (code.trim().toUpperCase() !== 'OMEGA-7') {
      flash('error');
      toast.error({
        title: 'Authorization denied',
        description: 'Invalid code — expected OMEGA-7.',
      });
      return;
    }
    flash('success');
    toast.success({
      title: 'Launch authorized',
      description: 'Code OMEGA-7 accepted.',
    });
  };

  return (
    <form className="nb-recipe-form nb-recipe-form--wide" onSubmit={handleSubmit} noValidate>
      <Panel
        title="Launch Authorization"
        footerActions={
          <div className="nb-panel__bay-row">
            <Button
              size="S"
              variant="standard"
              text="Fill valid code"
              onClick={() => {
                setCode('OMEGA-7');
                setSubmitted(false);
              }}
            />
            <Button
              type="submit"
              size="S"
              variant="filled"
              rounded="R"
              rightIcon={<ArrowRightIcon aria-hidden="true" />}
              text="Verify"
            />
          </div>
        }
      >
        <Panel surface="default" outline="200">
          <Input
            label="Command code"
            placeholder="OMEGA-7"
            isRequired
            value={code}
            onChange={(event) => setCode(event.target.value)}
            errors={error}
            helperText="Submit empty to test error Flash + Toast, or click Fill valid code."
          />
        </Panel>
      </Panel>
    </form>
  );
};

const CadencePresetsDemo = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [active, setActive] = useState('Standby — pick a cadence preset below.');

  const runPreset = (
    name: string,
    tone: 'error' | 'success',
    repeats: number,
    duration: number
  ) => {
    flash(tone, {repeats, duration});
    setActive(`${name}: flash('${tone}', { repeats: ${repeats}, duration: ${duration} })`);
    if (tone === 'error') {
      toast.error({title: name, description: `${repeats} blinks × ${duration}ms.`});
    } else {
      toast.success({title: name, description: `${repeats} blink × ${duration}ms.`});
    }
  };

  return (
    <div className="nb-recipe-col">
      <Panel scooped title="Pulse Cadence Presets">
        <Text component="p" variant="body3" className="nb-recipe-list__sub">
          {active}
        </Text>
        <Grid columns="auto-fit" minColumn="S" gap={5}>
          <Panel surface="default" outline="200" title="Single Ack">
            <Text component="p" variant="body3">
              Subtle 1× confirmation pulse (<code>120ms</code>) for routine saves.
            </Text>
            <div className="nb-recipe-actions">
              <Button
                size="S"
                variant="standard"
                rounded="R"
                leftIcon={<SparklesIcon aria-hidden="true" />}
                text="1× Success"
                onClick={() => runPreset('Single Ack', 'success', 1, 120)}
              />
            </div>
          </Panel>
          <Panel surface="default" outline="200" title="Red Alert">
            <Text component="p" variant="body3">
              Urgent 3× pulse (<code>150ms</code>) for critical rejections or lockouts.
            </Text>
            <div className="nb-recipe-actions">
              <Button
                size="S"
                variant="outlined"
                rounded="R"
                leftIcon={<ExclamationTriangleIcon aria-hidden="true" />}
                text="3× Error"
                onClick={() => runPreset('Red Alert', 'error', 3, 150)}
              />
            </div>
          </Panel>
        </Grid>
      </Panel>
    </div>
  );
};

const meta = {
  title: 'Components/Flash',
  component: FlashProvider,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          "Whole-UI color feedback: `useFlash().flash('error' | 'success', { repeats, duration })` temporarily shifts the entire Nebula semantic token surface (sculpted `Panel` hulls, flat cards, buttons, tactile controls, borders, and text) so the interface pulses cleanly without losing legibility.",
          'The blink is the *ambient feel*; the readable message belongs to `Toast`. On form submission or destructive confirms, call both `flash(...)` and `toast.*(...)`.',
          'Mount `<FlashProvider>` inside `<ThemeProvider>` and outside `<ToastProvider>`. `useFlash()` intentionally throws outside a provider so missing wiring never fails silently.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    children: {control: false},
    className: {control: false},
  },
} satisfies Meta<typeof FlashProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InteractiveConsole: Story = {
  parameters: {
    docs: {
      source: {
        code: `import {ThemeProvider, FlashProvider, ToastProvider, useFlash, useToast, Button} from 'nebula-ds-react-library';

// 1. Mount providers once at the app root:
<ThemeProvider theme="light" target="document">
  <FlashProvider>
    <ToastProvider placement="bottom-end">
      <App />
    </ToastProvider>
  </FlashProvider>
</ThemeProvider>

// 2. Trigger paired feedback anywhere inside:
const {flash} = useFlash();
const toast = useToast();

const handleSave = (ok: boolean) => {
  if (!ok) {
    flash('error');
    toast.error({title: 'Alert pulse triggered', description: 'Check the highlighted fields.'});
    return;
  }
  flash('success');
  toast.success({title: 'Signal acknowledged', description: 'Changes persisted.'});
};`,
      },
    },
  },
  render: () => (
    <FlashProvider>
      <ToastProvider placement="bottom-end">
        <InteractiveConsoleDemo />
      </ToastProvider>
    </FlashProvider>
  ),
};

export const ToneComparison: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Frozen mid-blink specimens of `.nb-flash--error` and `.nb-flash--success` side by side, showing how every Nebula 2.0 surface token (hull fill, stroke, tab dot, nested card, `Switch`, and `Button`) shifts coherently in both Light and Dark themes.',
      },
    },
  },
  render: () => (
    <Grid columns="auto-fit" minColumn="S" gap={5}>
      <div className="nb-flash nb-flash--error" style={{padding: 'var(--nb-4)'}}>
        <Panel
          title="Error Tone"
          footerActions={
            <div className="nb-panel__bay-row">
              <Button size="S" variant="standard" text="Dismiss" />
              <Button size="S" variant="filled" rounded="R" text="Retry" />
            </div>
          }
        >
          <Panel surface="default" outline="200">
            <Switch label="Containment lock" checked onCheckedChange={() => undefined} />
            <Text component="p" variant="body3">
              Hull stroke, primary accents, and contrast inks shift cleanly into signal crimson.
            </Text>
          </Panel>
        </Panel>
      </div>

      <div className="nb-flash nb-flash--success" style={{padding: 'var(--nb-4)'}}>
        <Panel
          title="Success Tone"
          footerActions={
            <div className="nb-panel__bay-row">
              <Button size="S" variant="standard" text="Details" />
              <Button size="S" variant="filled" rounded="R" text="Continue" />
            </div>
          }
        >
          <Panel surface="default" outline="200">
            <Switch label="Orbital sync" checked onCheckedChange={() => undefined} />
            <Text component="p" variant="body3">
              Hull stroke, primary accents, and contrast inks shift cleanly into shamrock green.
            </Text>
          </Panel>
        </Panel>
      </div>
    </Grid>
  ),
};

export const FormValidationPair: Story = {
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        story:
          'Recommended submit pattern: pair `flash("error" | "success")` with `toast.error/success(...)` and inline field errors inside a sculpted `Panel` form.',
      },
      source: {
        code: `const {flash} = useFlash();
const toast = useToast();
const [code, setCode] = useState('');
const [submitted, setSubmitted] = useState(false);

const error = submitted && code.trim() !== 'OMEGA-7'
  ? ['Enter authorization code OMEGA-7.']
  : undefined;

const onSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitted(true);
  if (code.trim() !== 'OMEGA-7') {
    flash('error');
    toast.error({title: 'Authorization denied', description: 'Invalid code.'});
    return;
  }
  flash('success');
  toast.success({title: 'Launch authorized', description: 'Code OMEGA-7 accepted.'});
};

<form onSubmit={onSubmit} noValidate>
  <Panel
    title="Launch Authorization"
    footerActions={
      <Button type="submit" size="S" variant="filled" rounded="R" text="Verify" />
    }
  >
    <Input label="Command code" isRequired value={code} onChange={(e) => setCode(e.target.value)} errors={error} />
  </Panel>
</form>`,
      },
    },
  },
  render: () => (
    <FlashProvider>
      <ToastProvider placement="bottom-end">
        <FormValidationDemo />
      </ToastProvider>
    </FlashProvider>
  ),
};

export const CustomCadence: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Compare a single subtle acknowledgment blink (`repeats: 1, duration: 120`) against an urgent triple alert (`repeats: 3, duration: 150`).',
      },
      source: {
        code: `const {flash} = useFlash();

// Subtle single acknowledgment pulse:
flash('success', {repeats: 1, duration: 120});

// Urgent triple alert pulse:
flash('error', {repeats: 3, duration: 150});`,
      },
    },
  },
  render: () => (
    <FlashProvider>
      <ToastProvider placement="bottom-end">
        <CadencePresetsDemo />
      </ToastProvider>
    </FlashProvider>
  ),
};
