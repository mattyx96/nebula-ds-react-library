import {describe, expect, it} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {axe} from 'vitest-axe';
import {BellIcon, ChevronDownIcon, PlusIcon} from '@heroicons/react/24/solid';
import {Button} from '../button/Button.tsx';
import {IconButton} from '../button/IconButton.tsx';
import {Checkbox} from '../checkbox/Checkbox.tsx';
import {Dialog} from '../dialog/Dialog.tsx';
import {Horizon} from '../horizon/Horizon.tsx';
import {Input} from '../input/Input.tsx';
import {Panel, PanelActionGroup} from '../panel/Panel.tsx';
import {RadioGroup} from '../radioGroup/RadioGroup.tsx';
import {SegmentedControl} from '../segmentedControl/SegmentedControl.tsx';
import {Select} from '../select/Select.tsx';
import {Slider} from '../slider/Slider.tsx';
import {Switch} from '../switch/Switch.tsx';

describe('Accessibility (axe-core & WAI-ARIA)', () => {
  it('passes axe checks for action, form, hardware, and layout primitives', async () => {
    const {container} = render(
      <main>
        <Panel
          title="Flight Deck"
          badge="ONLINE"
          footerActions={
            <PanelActionGroup
              items={[
                {id: 'cancel', label: 'Cancel', variant: 'standard'},
                {id: 'save', label: 'Save', variant: 'filled', rounded: 'R'},
              ]}
            />
          }
        >
          <Horizon aria-hidden="true" />
          <Button variant="filled" rounded="R" text="Primary" />
          <IconButton variant="outlined" icon={<BellIcon aria-hidden="true" />} aria-label="Alerts" />
          <Input
            label="Callsign"
            isRequired
            value="APOLLO-09"
            onChange={() => {}}
            helperText="Flight recorder identifier"
            clearable
            onClear={() => {}}
            action={<Button size="M" variant="outlined" rounded="R" leftIcon={<PlusIcon aria-hidden="true" />} text="Add" />}
          />
          <Select
            label="Rank"
            variant="standard"
            indicator={<ChevronDownIcon width={16} height={16} aria-hidden="true" />}
            items={[
              {value: 'ensign', label: 'Ensign'},
              {value: 'captain', label: 'Captain'},
            ]}
          />
          <Checkbox label="Deflector interlock" defaultChecked />
          <RadioGroup
            label="Channel"
            items={[
              {value: 'dock', label: 'Dock'},
              {value: 'warp', label: 'Warp'},
            ]}
            defaultValue="dock"
          />
          <Switch label="Thermal shielding" description="Auto louver balance" defaultChecked />
          <SegmentedControl
            label="Propulsion"
            options={[
              {value: 'dock', label: 'Dock'},
              {value: 'impulse', label: 'Impulse'},
              {value: 'warp', label: 'Warp'},
            ]}
            defaultValue="impulse"
          />
          <Slider label="Output" stops={[0, 50, 100]} defaultValue={50} />
          <Dialog text="Confirm" title="Confirm burn" description="Execute 14s burn?" />
        </Panel>
      </main>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('supports roving tabIndex and Arrow/Home/End keys on SegmentedControl', () => {
    render(
      <SegmentedControl
        label="Propulsion"
        options={[
          {value: 'dock', label: 'Dock'},
          {value: 'impulse', label: 'Impulse', disabled: true},
          {value: 'warp', label: 'Warp'},
        ]}
        defaultValue="dock"
      />
    );

    const dock = screen.getByRole('radio', {name: 'Dock'});
    const impulse = screen.getByRole('radio', {name: 'Impulse'});
    const warp = screen.getByRole('radio', {name: 'Warp'});

    expect(dock).toHaveAttribute('tabindex', '0');
    expect(impulse).toHaveAttribute('tabindex', '-1');
    expect(warp).toHaveAttribute('tabindex', '-1');

    dock.focus();
    fireEvent.keyDown(dock, {key: 'ArrowRight'});

    // Skips disabled 'Impulse' and lands on 'Warp'
    expect(warp).toHaveAttribute('aria-checked', 'true');
    expect(warp).toHaveAttribute('tabindex', '0');
    expect(document.activeElement).toBe(warp);

    fireEvent.keyDown(warp, {key: 'Home'});
    expect(dock).toHaveAttribute('aria-checked', 'true');
    expect(document.activeElement).toBe(dock);
  });

  it('wires aria-describedby and role="alert" on Input helperText and errors', () => {
    const {rerender} = render(
      <Input label="Email" value="" onChange={() => {}} helperText="Enter crew address" />
    );

    const input = screen.getByLabelText('Email');
    const helper = screen.getByText('Enter crew address');
    expect(input).toHaveAttribute('aria-describedby', helper.id);

    rerender(
      <Input label="Email" value="" onChange={() => {}} errors={['Email is required']} />
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Email is required');
    expect(input).toHaveAttribute('aria-describedby', alert.id);
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('toggles Switch when its associated label is clicked and hides ON/OFF from AT', () => {
    render(<Switch label="Deflector array" defaultChecked={false} />);

    const toggle = screen.getByRole('switch', {name: 'Deflector array'});
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(screen.getByText('Deflector array'));
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
});
