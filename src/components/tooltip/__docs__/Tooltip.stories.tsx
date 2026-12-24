import type {Meta, StoryObj} from '@storybook/react';
import {InformationCircleIcon, WrenchScrewdriverIcon} from '@heroicons/react/24/solid';
import {Tooltip} from '../Tooltip.tsx';
import {Button} from '../../button/Button.tsx';
import {IconButton} from '../../button/IconButton.tsx';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component:
          'Zag.js-backed clean-room tooltip readout shown on hover or keyboard focus. `Button` accepts an optional `tooltip` prop, and `IconButton` automatically displays `tooltip` or falls back to `aria-label` (pass `tooltip={null}` to opt out).',
      },
    },
  },
  argTypes: {
    children: {control: false},
    positioning: {control: false},
    onOpenChange: {control: false},
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: 'Open orbital telemetry readout',
    placement: 'top',
    children: <Button variant="standard" text="Hover or focus me" />,
  },
  render: (args) => (
    <div style={{display: 'flex', justifyContent: 'center', padding: 'var(--nb-8)'}}>
      <Tooltip {...args}>
        <Button variant="standard" text="Hover or focus me" />
      </Tooltip>
    </div>
  ),
};

export const Placements: Story = {
  args: {
    content: 'Tooltip label',
    children: <Button variant="standard" text="Trigger" />,
  },
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--nb-5)',
        justifyContent: 'center',
        padding: 'var(--nb-8)',
      }}
    >
      {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
        <Tooltip key={placement} content={`Placement: ${placement}`} placement={placement}>
          <Button variant="standard" size="S" text={placement} />
        </Tooltip>
      ))}
    </div>
  ),
};

export const OnButtons: Story = {
  args: {
    content: 'Tooltip label',
    children: <Button variant="standard" text="Trigger" />,
  },
  render: () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--nb-4)',
        justifyContent: 'center',
        padding: 'var(--nb-8)',
      }}
    >
      <Button
        variant="filled"
        rounded="L"
        tooltip="Commit current flight plan"
        text="Commit"
      />
      <Button
        variant="standard"
        disabled
        tooltip="Available once diagnostics complete"
        text="Disabled"
      />
      <IconButton
        variant="standard"
        icon={<WrenchScrewdriverIcon aria-hidden="true" />}
        tooltip="Calibration settings"
      />
      <IconButton
        variant="outlined"
        rounded="R"
        icon={<InformationCircleIcon aria-hidden="true" />}
        aria-label="Fallback from aria-label"
      />
    </div>
  ),
};
