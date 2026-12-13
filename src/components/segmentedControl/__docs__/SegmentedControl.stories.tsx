import type {Meta, StoryObj} from '@storybook/react';
import {SegmentedControl} from '../SegmentedControl.tsx';

const meta = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Sculpted Segmented Rail: a recessed asymmetric LCARS channel where a solid primary capsule glides smoothly beneath the active option.',
      },
    },
  },
  argTypes: {
    options: {control: false},
    value: {control: false},
    onValueChange: {control: false},
  },
  args: {
    label: 'Propulsion Mode',
    defaultValue: 'warp',
    disabled: false,
    options: [
      {value: 'dock', label: 'Dock'},
      {value: 'impulse', label: 'Impulse'},
      {value: 'warp', label: 'Warp'},
      {value: 'orbit', label: 'Orbit'},
    ],
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <SegmentedControl {...args}/>,
};
