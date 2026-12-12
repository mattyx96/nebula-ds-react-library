import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {ArrowRightIcon} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button';
import {Checkbox} from '../../components/checkbox/Checkbox';
import {FlashProvider} from '../../components/flash/FlashProvider';
import {useFlash} from '../../components/flash/flashContext';
import {ToastProvider} from '../../components/toast/Toast';
import {useToast} from '../../components/toast/toastContext';
import {Input} from '../../components/input/Input';
import {Panel} from '../../components/panel/Panel';
import {ScoopedPanel} from '../../components/scoopedPanel/ScoopedPanel';
import {Text} from '../../components/typography/Typography';

type LoginValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

const emptyValues: LoginValues = {email: '', password: '', rememberMe: false};

const LoginForm = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [values, setValues] = useState<LoginValues>(emptyValues);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailError =
    submitted && !/^\S+@\S+\.\S+$/.test(values.email)
      ? ['Enter a valid email address']
      : undefined;
  const passwordError =
    submitted && values.password.length < 6 ? ['Password must be at least 6 characters'] : undefined;

  const isDirty = JSON.stringify(values) !== JSON.stringify(emptyValues);

  const handleReset = () => {
    setValues(emptyValues);
    setSubmitted(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (emailError || passwordError) {
      flash('error');
      toast.error({title: 'Cannot sign in', description: 'Check the highlighted fields.'});
      return;
    }
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(false);
      setValues(emptyValues);
      flash('success');
      toast.success({title: 'Welcome aboard', description: 'You have been signed in.'});
    }, 800);
  };

  return (
    <form className="nb-recipe-form nb-recipe-form--wide" onSubmit={handleSubmit} noValidate>
      <ScoopedPanel
        tabTitle={<Text component="span" variant="header5">Access Console</Text>}
        badge={isSubmitting ? 'VERIFYING' : 'AUTH'}
        footerActions={
          <div className="nb-scooped-panel__bay-row">
            <Button
              variant="standard"
              size="S"
              text="Clear"
              onClick={handleReset}
              disabled={isSubmitting || (!isDirty && !submitted)}
            />
            <Button
              type="submit"
              variant="filled"
              size="S"
              rounded="R"
              rightIcon={<ArrowRightIcon aria-hidden="true" />}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </div>
        }
      >
        <Panel surface="default" outline="200">
          <div className="nb-recipe-fields">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              isRequired
              value={values.email}
              onChange={(event) => setValues({...values, email: event.target.value})}
              errors={emailError}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              isRequired
              value={values.password}
              onChange={(event) => setValues({...values, password: event.target.value})}
              errors={passwordError}
            />
            <Checkbox
              label="Remember me"
              checked={values.rememberMe}
              onCheckedChange={(checked) => setValues({...values, rememberMe: checked === true})}
            />
          </div>
        </Panel>
      </ScoopedPanel>
    </form>
  );
};

const meta = {
  title: 'Recipes/Login Form',
  component: LoginForm,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A self-contained sign-in flow housed in a `ScoopedPanel` with sculpted half-pill `footerActions` (`Clear` + `Sign in`). Nests two validated `Input`s and a `Checkbox` inside a `Panel` (`surface="default"`). On submit, flashes `error`/`success` via `Flash` **and** fires a matching `Toast`.',
      },
    },
  },
} satisfies Meta<typeof LoginForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <FlashProvider>
      <ToastProvider>
        <LoginForm />
      </ToastProvider>
    </FlashProvider>
  ),
};
