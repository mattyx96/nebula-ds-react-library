import {useState} from 'react';
import {Input} from '../components/input/Input.tsx';
import {Checkbox} from '../components/checkbox/Checkbox.tsx';
import {RadioGroup} from '../components/radioGroup/RadioGroup.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {Button} from '../components/button/Button.tsx';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';
import {inputRoundedVariants, inputSizeVariants, inputVariantVariants} from '../variants/input';
import {checkboxRoundedVariants, checkboxSizeVariants} from '../variants/checkbox';
import {radioRoundedVariants, radioSizeVariants} from '../variants/radioGroup';

export const InputPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const {flash} = useFlash();
  const toast = useToast();

  const nameError = submitted && name.trim().length === 0 ? ['Name is required'] : undefined;
  const emailError =
    submitted && !/^\S+@\S+\.\S+$/.test(email) ? ['Enter a valid email address'] : undefined;

  const handleSubmit = () => {
    setSubmitted(true);
    const validName = name.trim().length > 0;
    const validEmail = /^\S+@\S+\.\S+$/.test(email);
    if (!validName || !validEmail) {
      flash('error');
      toast.error({title: 'Invalid form', description: 'Fix the highlighted fields.'});
      return;
    }
    flash('success');
    toast.success({title: 'Crew registered', description: `Welcome aboard, ${name}.`});
  };

  return (
    <>
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Form Controls: Input, Checkbox & RadioGroup
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Repaired helper/error text sizing hierarchy, size-scaled Checkbox & RadioGroup labels
          (via CSS <code>:has()</code>), and underline-only text variant radius handling.
        </Text>
      </div>
      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Sizes
        </Text>
        <div className="nb-demo-input__col">
          {inputSizeVariants.map((size) => (
            <Input key={size} size={size} label={`Size ${size}`} placeholder={`Size ${size}`}/>
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Variants
        </Text>
        <div className="nb-demo-input__col">
          {inputVariantVariants.map((variant) => (
            <Input key={variant} variant={variant} label={variant} placeholder={variant}/>
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Rounded Corners
        </Text>
        <div className="nb-demo-input__col">
          {inputRoundedVariants.map((rounded) => (
            <Input key={rounded} rounded={rounded} placeholder={String(rounded)}/>
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          States
        </Text>
        <div className="nb-demo-input__col">
          <Input label="Helper" placeholder="With a hint" helperText="This is a hint."/>
          <Input label="Invalid" placeholder="Has an error" errors={['Required field']}/>
          <Input label="Disabled" placeholder="Disabled" disabled value="locked"/>
          <Input label="Required" placeholder="Required" isRequired/>
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Checkbox — Sizes
        </Text>
        <div className="nb-demo-menu__row">
          {checkboxSizeVariants.map((size) => (
            <Checkbox key={size} size={size} label={`Size ${size}`}/>
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Checkbox — Rounded Corners
        </Text>
        <div className="nb-demo-input__col">
          {checkboxRoundedVariants.map((rounded) => (
            <Checkbox key={rounded} rounded={rounded} defaultChecked label={String(rounded)}/>
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Radio Group — Sizes
        </Text>
        <div className="nb-demo-input__col">
          {radioSizeVariants.map((size) => (
            <RadioGroup
              key={size}
              size={size}
              label={`Size ${size}`}
              defaultValue="apple"
              items={[
                {value: 'apple', label: 'Apples'},
                {value: 'orange', label: 'Oranges'},
              ]}
            />
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Radio Group — Orientation & Rounded
        </Text>
        <div className="nb-demo-input__col">
          <RadioGroup
            label="Horizontal"
            orientation="horizontal"
            defaultValue="apple"
            items={[
              {value: 'apple', label: 'Apples'},
              {value: 'orange', label: 'Oranges'},
              {value: 'mango', label: 'Mangoes'},
            ]}
          />
          {radioRoundedVariants.map((rounded) => (
            <RadioGroup
              key={rounded}
              label={String(rounded)}
              rounded={rounded}
              defaultValue="apple"
              items={[
                {value: 'apple', label: 'Apples'},
                {value: 'orange', label: 'Oranges'},
              ]}
            />
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header2" className="nb-demo-menu__title">
          Form Example
        </Text>
        <div className="nb-demo-input__form">
          <Input
            label="Name"
            isRequired
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            errors={nameError}
          />
          <Input
            label="Email"
            type="email"
            isRequired
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            errors={emailError}
          />
          <Checkbox
            label="Remember me"
            checked={rememberMe}
            onCheckedChange={(c) => setRememberMe(c === true)}
          />
          <div className="nb-demo-menu__row">
            <Button variant="standard" size="S" text="Reset" onClick={() => {
              setName('');
              setEmail('');
              setRememberMe(false);
              setSubmitted(false);
            }}/>
            <Button variant="filled" size="S" rounded="R" text="Submit" onClick={handleSubmit}/>
          </div>
        </div>
      </section>
    </>
  );
};
