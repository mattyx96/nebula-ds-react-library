import type {Meta, StoryObj} from '@storybook/react';
import {Horizon} from '../Horizon';

const meta = {
  title: 'Components/Horizon',
  component: Horizon,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Kinetic & Orbital Horizon: decorative SVG band of receding lines in four space-age modes (`orbital`, `solar`, `telemetry`, and `classic`). Pass `aria-hidden="true"` when purely decorative.',
          'Defaults to `mode="orbital"` using theme-aware contrast and primary tokens.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    mode: {
      control: {type: 'inline-radio'},
      options: ['orbital', 'solar', 'telemetry', 'classic'],
    },
    curvature: {control: {type: 'range', min: -55, max: 65, step: 1}},
    scanning: {control: 'boolean'},
    color: {control: 'color'},
    numLines: {control: 'number'},
    lineThickness: {control: 'number'},
    height: {control: 'number'},
    width: {control: 'number'},
    inverse: {control: 'boolean'},
  },
  args: {
    mode: 'orbital',
    curvature: 42,
    scanning: true,
    numLines: 15,
    lineThickness: 12,
    height: 220,
    className: 'nb-demo-w-full',
    inverse: false,
  },
} satisfies Meta<typeof Horizon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Orbital: Story = {
  args: {mode: 'orbital'},
};

export const SolarChromatic: Story = {
  args: {mode: 'solar'},
};

export const TelemetryWave: Story = {
  args: {mode: 'telemetry', scanning: true},
};

export const ClassicStripes: Story = {
  args: {mode: 'classic'},
};
