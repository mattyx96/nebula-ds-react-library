import type {Meta, StoryObj} from '@storybook/react';
import {Button} from '../../button/Button';
import {Panel} from '../Panel.tsx';
import {Text} from '../../typography/Typography';
import {panelOutlineVariants, panelSurfaceVariants} from '../../../variants/panel';

const actions = (
  <div className="nb-demo-actions">
    <Button className="nb-demo-w-full nb-demo-span-3" size="S" variant="standard" text="Cancel"/>
    <Button className="nb-demo-w-full nb-demo-span-2" rounded="R" size="S" variant="filled" text="Confirm"/>
  </div>
);

const title = (text = 'Module details') => (
  <Text component="h6" variant="header6">{text}</Text>
);

const meta = {
  title: 'Components/Panel',
  component: Panel,
  tags: ['autodocs', '!dev'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'The Nebula **hierarchy surface**: a clean, uniform-radius container used to group nested content inside pages or `ScoopedPanel` hulls (without oversized bottom-left rounding).',
          '`surface` (`default | subtle | elevated`) establishes visual layering against parent surfaces; `outline` (`50 | 200 | 500 | 700`) adjusts hairline/accent border strength.',
          'Historical name: `Paper` remains exported as a deprecated alias.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    surface: {
      control: {type: 'inline-radio'},
      options: panelSurfaceVariants,
      table: {defaultValue: {summary: 'default'}},
    },
    outline: {
      control: {type: 'inline-radio'},
      options: panelOutlineVariants,
      table: {defaultValue: {summary: '200'}},
    },
    children: {control: {disable: true}},
    renderTitle: {control: {disable: true}},
    renderActions: {control: {disable: true}},
  },
  args: {
    surface: 'subtle',
    outline: '200',
    children: null,
  },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Panel {...args} renderTitle={title('Telemetry Module')} renderActions={actions}>
      <Text component="p" variant="body2">
        Uniform-radius hierarchy panel designed to nest cleanly inside pages and ScoopedPanel hulls.
      </Text>
    </Panel>
  ),
};

export const SurfaceHierarchy: Story = {
  render: () => (
    <div className="nb-demo-row--lg">
      {panelSurfaceVariants.map((surface) => (
        <Panel
          key={surface}
          surface={surface}
          outline="200"
          renderTitle={title(`surface="${surface}"`)}
        >
          <Text component="p" variant="body3">
            Layered background contrast for grouping nested controls.
          </Text>
        </Panel>
      ))}
    </div>
  ),
};

export const OutlineMatrix: Story = {
  render: () => (
    <div className="nb-demo-row--lg">
      {panelSurfaceVariants.map((surface) =>
        panelOutlineVariants.map((outline) => (
          <Panel
            key={`${surface}-${outline}`}
            surface={surface}
            outline={outline}
            renderTitle={title(`${surface} · outline=${outline}`)}
          >
            <Text component="p" variant="body3">
              Hierarchy container specimen.
            </Text>
          </Panel>
        ))
      )}
    </div>
  ),
};
