import type {Meta, StoryObj} from '@storybook/react';
import {Slider} from '../Slider.tsx';

const meta = {
  title: 'Components/Slider',
  component: Slider,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Vernier Detent Fader: a Braun-inspired linear range fader with a ridged sliding thumb, graduated vernier ticks, live numeric readout, and optional snap-detent stop buttons.',
      },
    },
  },
  argTypes: {
    value: {control: false},
    onValueChange: {control: false},
    stops: {control: false},
  },
  args: {
    label: 'Thruster Output',
    defaultValue: 75,
    min: 0,
    max: 100,
    step: 1,
    unit: '%',
    stops: [0, 25, 50, 75, 100],
    disabled: false,
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{maxWidth: '460px'}}>
      <Slider {...args}/>
    </div>
  ),
};
