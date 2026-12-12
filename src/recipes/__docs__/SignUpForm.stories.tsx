import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {ArrowRightIcon, ChevronDownIcon} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button';
import {Checkbox} from '../../components/checkbox/Checkbox';
import {FlashProvider} from '../../components/flash/FlashProvider';
import {useFlash} from '../../components/flash/flashContext';
import {ToastProvider} from '../../components/toast/Toast';
import {useToast} from '../../components/toast/toastContext';
import {Input} from '../../components/input/Input';
import {Panel} from '../../components/panel/Panel';
import {RadioGroup} from '../../components/radioGroup/RadioGroup';
import {ScoopedPanel} from '../../components/scoopedPanel/ScoopedPanel';
import {Select} from '../../components/select/Select';
import {Text} from '../../components/typography/Typography';

const divisions = [
  {value: 'command', label: 'Command'},
  {value: 'operations', label: 'Operations'},
  {value: 'sciences', label: 'Sciences'},
];

const ranks = [
  {value: 'ensign', label: 'Ensign'},
  {value: 'lieutenant', label: 'Lieutenant'},
  {value: 'commander', label: 'Commander'},
  {value: 'captain', label: 'Captain'},
];

const chevron = <ChevronDownIcon width={16} height={16} aria-hidden="true" />;

type SignUpValues = {
  name: string;
  email: string;
  password: string;
  rank: string[];
  division: string | null;
  terms: boolean;
};

const emptyValues: SignUpValues = {
  name: '',
  email: '',
  password: '',
  rank: [],
  division: null,
  terms: false,
};

const SignUpForm = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [values, setValues] = useState<SignUpValues>(emptyValues);
  const [submitted, setSubmitted] = useState(false);

  const nameError =
    submitted && values.name.trim().length < 2 ? ['Enter your full name'] : undefined;
  const emailError =
    submitted && !/^\S+@\S+\.\S+$/.test(values.email) ? ['Enter a valid email address'] : undefined;
  const passwordError =
    submitted && values.password.length < 8
      ? ['Password must be at least 8 characters']
      : undefined;
  const rankError = submitted && values.rank.length === 0 ? ['Pick a rank'] : undefined;
  const divisionError = submitted && !values.division ? ['Pick a division'] : undefined;
  const termsError = submitted && !values.terms ? ['You must accept the terms'] : undefined;

  const isDirty = JSON.stringify(values) !== JSON.stringify(emptyValues);

  const handleReset = () => {
    setValues(emptyValues);
    setSubmitted(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (
      nameError ||
      emailError ||
      passwordError ||
      rankError ||
      divisionError ||
      termsError
    ) {
      flash('error');
      toast.error({title: 'Cannot create account', description: 'Check the highlighted fields.'});
      return;
    }
    flash('success');
    toast.success({
      title: 'Welcome to Starfleet',
      description: 'Your account has been created and you are signed in.',
    });
    setSubmitted(false);
    setValues(emptyValues);
  };

  return (
    <form className="nb-recipe-form nb-recipe-form--wide" onSubmit={handleSubmit} noValidate>
      <ScoopedPanel
        tabTitle={<Text component="span" variant="header5">Create Account</Text>}
        badge="ENROLLMENT"
        footerActions={
          <div className="nb-scooped-panel__bay-row">
            <Button
              variant="standard"
              size="S"
              text="Clear"
              onClick={handleReset}
              disabled={!isDirty && !submitted}
            />
            <Button
              type="submit"
              variant="filled"
              size="S"
              rounded="R"
              rightIcon={<ArrowRightIcon aria-hidden="true" />}
              text="Sign up"
            />
          </div>
        }
      >
        <Panel surface="default" outline="200">
          <div className="nb-recipe-fields">
            <Input
              label="Full name"
              placeholder="James T. Kirk"
              isRequired
              value={values.name}
              onChange={(event) => setValues({...values, name: event.target.value})}
              errors={nameError}
            />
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
              placeholder="At least 8 characters"
              isRequired
              value={values.password}
              onChange={(event) => setValues({...values, password: event.target.value})}
              errors={passwordError}
            />
            <Select
              label="Rank"
              variant="standard"
              placeholder="Pick a rank"
              indicator={chevron}
              items={ranks}
              value={values.rank}
              onValueChange={(rank) => setValues({...values, rank})}
              invalid={Boolean(rankError)}
              className="nb-recipe-select-full"
            />
            <RadioGroup
              label="Division"
              orientation="horizontal"
              items={divisions}
              value={values.division}
              onValueChange={(division) => setValues({...values, division})}
              invalid={Boolean(divisionError)}
            />
            <div className="nb-recipe-divider">
              <Checkbox
                label="I accept the terms of service"
                checked={values.terms}
                onCheckedChange={(checked) => setValues({...values, terms: checked === true})}
                invalid={Boolean(termsError)}
              />
            </div>
          </div>
        </Panel>
      </ScoopedPanel>
    </form>
  );
};

const meta = {
  title: 'Recipes/Sign Up Form',
  component: SignUpForm,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A full registration flow housed in a `ScoopedPanel` with sculpted half-pill `footerActions` (`Clear` + `Sign up`). Nests `Input`, `Select` (`variant="standard"`), horizontal `RadioGroup`, and `Checkbox` inside a `Panel` (`surface="default"`), wired to one `values` state object with inline validation, `Flash`, and `Toast` feedback.',
      },
    },
  },
} satisfies Meta<typeof SignUpForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <FlashProvider>
      <ToastProvider>
        <SignUpForm />
      </ToastProvider>
    </FlashProvider>
  ),
};
