import type {Meta, StoryObj} from '@storybook/react';
import {Switch} from '../Switch.tsx';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Braun / LCARS Detent Rocker Switch: an asymmetric molded track with a ridged sliding detent thumb and high-contrast `ON`/`OFF` readout.',
      },
    },
  },
  argTypes: {
    checked: {control: false},
    onCheckedChange: {control: false},
  },
  args: {
    label: 'Deflector Array',
    description: 'Primary hull field',
    defaultChecked: true,
    disabled: false,
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <Switch {...args}/>,
};

export const OffAndDisabled: Story = {
  render: () => (
    <div className="nb-demo-col">
      <Switch label="Subspace Relay" description="Continuous telemetry ping" defaultChecked={false}/>
      <Switch label="Containment Lock" description="Override disabled" defaultChecked disabled/>
    </div>
  ),
};
