import type {Meta, StoryObj} from '@storybook/react';
import {Grid, GridItem} from '../Grid';
import {Panel} from '../../panel/Panel';
import {Text} from '../../typography/Typography';
import {Button} from '../../button/Button';
import {
  gridAlignVariants,
  gridJustifyVariants,
  gridMinColumnVariants,
  gridSpaceVariants,
} from '../../../variants/grid';

const meta = {
  title: 'Components/Grid',
  component: Grid,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Token-locked CSS Grid layout primitive (`Grid` + `GridItem`) designed for Nebula DS.',
          'Enforces Nebula spacing tokens (`--nb-0`…`--nb-10`), intrinsic fluid tracks (`auto-fit` / `auto-fill` with `--nb-10`-derived `minColumn` presets), container-query responsive breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`), and progressive CSS Subgrid alignment.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    columns: {
      control: {type: 'select'},
      options: ['auto-fit', 'auto-fill', 1, 2, 3, 4, 6, 12],
    },
    minColumn: {
      control: {type: 'inline-radio'},
      options: gridMinColumnVariants,
    },
    gap: {
      control: {type: 'select'},
      options: gridSpaceVariants,
    },
    rowGap: {
      control: {type: 'select'},
      options: [undefined, ...gridSpaceVariants],
    },
    columnGap: {
      control: {type: 'select'},
      options: [undefined, ...gridSpaceVariants],
    },
    padding: {
      control: {type: 'select'},
      options: [undefined, ...gridSpaceVariants],
    },
    align: {
      control: {type: 'inline-radio'},
      options: gridAlignVariants,
    },
    justify: {
      control: {type: 'inline-radio'},
      options: gridJustifyVariants,
    },
    fullHeight: {
      control: {type: 'boolean'},
    },
    responsive: {
      control: {type: 'inline-radio'},
      options: ['container', 'viewport'],
    },
    as: {control: false},
    containerClassName: {control: false},
    children: {control: false},
  },
  args: {
    columns: 'auto-fit',
    minColumn: 'M',
    gap: '5',
    align: 'stretch',
    justify: 'stretch',
    fullHeight: false,
    responsive: 'container',
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FluidAutoFit: Story = {
  render: (args) => (
    <Grid {...args}>
      {['Telemetry', 'Propulsion', 'Life Support', 'Navigation'].map((label, idx) => (
        <Panel key={label} surface="default" outline="200">
          <Text component="span" variant="caption">
            MODULE 0{idx + 1}
          </Text>
          <Text component="h3" variant="header5">
            {label}
          </Text>
          <Text component="p" variant="body3">
            Fluid track sized from Nebula&apos;s token scale with zero overflow on narrow viewports.
          </Text>
        </Panel>
      ))}
    </Grid>
  ),
};

export const ResponsiveConsole12Col: Story = {
  args: {
    gap: '6',
    responsive: 'container',
  },
  argTypes: {
    columns: {control: false},
    minColumn: {control: false},
  },
  render: (args) => (
    <Grid {...args} columns={{base: 1, md: 12}}>
      <GridItem colSpan="full">
        <Panel surface="subtle" outline="200">
          <Text component="span" variant="caption">
            SPAN FULL · 1 / -1
          </Text>
          <Text component="h3" variant="header5">
            Orbital Status Banner
          </Text>
        </Panel>
      </GridItem>
      <GridItem colSpan={{base: 1, md: 8}}>
        <Panel surface="default" outline="200">
          <Text component="span" variant="caption">
            PRIMARY · 8 / 12 COLS (MD+)
          </Text>
          <Text component="h3" variant="header5">
            Flight Control Deck
          </Text>
          <Text component="p" variant="body3">
            Adapts to the parent container width via CSS container queries.
          </Text>
        </Panel>
      </GridItem>
      <GridItem colSpan={{base: 1, md: 4}}>
        <Panel surface="elevated" outline="200">
          <Text component="span" variant="caption">
            INSPECTOR · 4 / 12 COLS (MD+)
          </Text>
          <Text component="h3" variant="header5">
            Diagnostics
          </Text>
          <Text component="p" variant="body3">
            Stacks cleanly into a single column below 768px container width.
          </Text>
        </Panel>
      </GridItem>
    </Grid>
  ),
};

export const SubgridAlignedCards: Story = {
  args: {
    columns: {base: 1, md: 3},
    gap: '5',
  },
  argTypes: {
    columns: {control: false},
    minColumn: {control: false},
  },
  render: (args) => (
    <Grid {...args} columns={{base: 1, md: 3}}>
      {[
        {
          code: 'SYS-01',
          title: 'Short Title',
          body: 'Compact description.',
          cta: 'Inspect',
        },
        {
          code: 'SYS-02',
          title: 'Multi-line Subsystem Header That Wraps',
          body: 'A much longer operational summary demonstrating how subgrid locks header, body, and footer rows across sibling panels.',
          cta: 'Configure',
        },
        {
          code: 'SYS-03',
          title: 'Shield Array',
          body: 'Nominal harmonics across all four perimeter sectors.',
          cta: 'Engage',
        },
      ].map((card) => (
        <GridItem key={card.code} rowSpan={3} subgrid="rows">
          <Panel surface="default" outline="200">
            <Text component="span" variant="caption">
              {card.code}
            </Text>
            <Text component="h3" variant="header5">
              {card.title}
            </Text>
            <Text component="p" variant="body3">
              {card.body}
            </Text>
            <Button size="S" variant="standard" rounded="R" text={card.cta} />
          </Panel>
        </GridItem>
      ))}
    </Grid>
  ),
};

export const FullHeightAdaptive: Story = {
  args: {
    columns: 'auto-fit',
    minColumn: 'M',
    gap: '5',
    fullHeight: true,
  },
  render: (args) => (
    <Panel surface="elevated" title="Viewport Shell" style={{height: 480}}>
      <Grid {...args}>
        {[
          {
            code: 'DECK-01',
            title: 'Flight Systems',
            body: 'Stretches vertically to fill the enclosing Panel height.',
          },
          {
            code: 'DECK-02',
            title: 'Reactor Bus',
            body: 'Rows share remaining vertical space via align-content: stretch.',
          },
          {
            code: 'DECK-03',
            title: 'Navigation',
            body: 'Adapts naturally and lets the parent scroll when content overflows.',
          },
          {
            code: 'DECK-04',
            title: 'Bridge Log',
            body: 'Toggle fullHeight in Controls to compare stretched vs intrinsic height.',
          },
        ].map((card) => (
          <Panel key={card.code} surface="default" outline="200">
            <Text component="span" variant="caption">
              {card.code}
            </Text>
            <Text component="h3" variant="header5">
              {card.title}
            </Text>
            <Text component="p" variant="body3">
              {card.body}
            </Text>
          </Panel>
        ))}
      </Grid>
    </Panel>
  ),
};
