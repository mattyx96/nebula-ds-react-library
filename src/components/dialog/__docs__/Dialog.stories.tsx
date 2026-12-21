import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {ArrowRightIcon} from '@heroicons/react/24/solid';
import {Dialog} from '../Dialog.tsx';
import {menuSizeVariants, menuVariantVariants, menuRoundedVariants} from '../../../variants/menu';
import {Button} from '../../button/Button.tsx';
import {Text} from '../../typography/Typography.tsx';

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Sculpted modal dialog built on `@zag-js/dialog` and a sculpted `Panel` hull, floating over a center-luminous frosted backdrop (`blur(22px)`).',
          'Pass action buttons to `footerActions` so they dock cleanly into the bottom-right cutout with half-pill (`- >`) LCARS stacking. `titlePlacement` defaults to `"inside"` and can be toggled to `"outside"`.',
          'For destructive confirmations pass `role="alertdialog"`, keep the confirm button `filled` (`rounded="R"`), and pair with `Flash` + `Toast`.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    size: {
      control: {type: 'inline-radio'},
      options: menuSizeVariants,
      table: {defaultValue: {summary: 'M'}},
    },
    variant: {
      control: {type: 'inline-radio'},
      options: menuVariantVariants,
      table: {defaultValue: {summary: 'filled'}},
    },
    rounded: {
      control: {type: 'inline-radio'},
      options: menuRoundedVariants,
      table: {defaultValue: {summary: 'R'}},
    },
    titlePlacement: {
      control: {type: 'inline-radio'},
      options: ['inside', 'outside'],
      table: {defaultValue: {summary: 'inside'}},
    },
    accentBorder: {control: 'boolean'},
    cornerRadius: {control: {type: 'range', min: 0, max: 24, step: 1}},
    trigger: {control: {disable: true}},
    children: {control: {disable: true}},
    footerActions: {control: {disable: true}},
  },
  args: {
    text: 'Launch Modal',
    title: 'Confirm Orbital Burn',
    titlePlacement: 'inside',
    accentBorder: false,
    description: 'Thrusters will fire for 14.2 seconds to circularize orbit at 420 km.',
    size: 'M',
    variant: 'filled',
    rounded: 'R',
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <Dialog
        {...args}
        open={open}
        onOpenChange={setOpen}
        footerActions={
          <div className="nb-panel__bay-row">
            <Button
              variant="standard"
              size="S"
              text="Cancel"
              onClick={() => setOpen(false)}
            />
            <Button
              variant="filled"
              size="S"
              rounded="R"
              rightIcon={<ArrowRightIcon/>}
              text="Execute"
              onClick={() => setOpen(false)}
            />
          </div>
        }
      >
        <Text component="p" variant="body3">
          Title, close button, and footer actions each dock cleanly into uniform-radius sculpted
          cutouts over the frosted backdrop.
        </Text>
      </Dialog>
    );
  },
};

export const OutsideTitle: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <Dialog
        {...args}
        titlePlacement="outside"
        variant="outlined"
        text="Open Outside-Title Modal"
        open={open}
        onOpenChange={setOpen}
        footerActions={
          <div className="nb-panel__bay-row">
            <Button variant="standard" size="S" text="Cancel" onClick={() => setOpen(false)}/>
            <Button variant="filled" size="S" rounded="R" text="Confirm" onClick={() => setOpen(false)}/>
          </div>
        }
      >
        <Text component="p" variant="body3">
          With <code>titlePlacement=&quot;outside&quot;</code>, the title sits outside the hull in
          its own carved top-left cove beside the close trigger.
        </Text>
      </Dialog>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="nb-demo-row">
      {menuSizeVariants.map((size) => (
        <Dialog
          key={size}
          text={`Size ${size}`}
          size={size}
          rounded="R"
          title="Confirm Orbital Burn"
          description={`Opened from a size ${size} trigger.`}
        >
          <Text component="p" variant="body3">
            Press Escape or click outside to dismiss.
          </Text>
        </Dialog>
      ))}
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="nb-demo-row">
      {menuVariantVariants.map((variant) => (
        <Dialog
          key={variant}
          text={variant}
          variant={variant}
          rounded="R"
          title="Confirm Orbital Burn"
          description="Consistent sculpted modal over a frosted veil."
        >
          <Text component="p" variant="body3">
            Trigger style matches all four Button variants.
          </Text>
        </Dialog>
      ))}
    </div>
  ),
};
