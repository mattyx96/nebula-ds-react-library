import type { Meta, StoryObj } from '@storybook/react';
import {
  buttonRoundedVariants,
  buttonSizeVariants,
  buttonVariantVariants,
} from '../../../variants/button';
import { IconButton } from '../IconButton.tsx';
import { EllipsisHorizontalIcon, PencilIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/solid';

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Icon-only button with the same `variant`/`size`/`rounded` (`Default | R | L`) vocabulary as `Button`. `icon` is required — pass a heroicons element.',
          'Always set `aria-label`: an icon carries no accessible name by itself. Pass `menu={{ items, onSelect }}` to turn any IconButton into a responsive dropdown / mobile-sheet trigger.',
          'Pair the heavy side (`R` or `L`) with the outer edge of a stack or sculpted `Panel` flank.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    icon: {
      control: { disable: true },
      table: {
        type: {
          summary: 'ReactNode',
        },
      },
    },
    size: {
      control: { type: 'inline-radio' },
      options: buttonSizeVariants,
      table: {
        defaultValue: {
          summary: 'M',
        },
      },
    },
    variant: {
      control: { type: 'inline-radio' },
      defaultValue: 'filled',
      options: buttonVariantVariants,
      table: {
        defaultValue: {
          summary: 'filled',
        },
      },
    },
    rounded: {
      control: { type: 'inline-radio' },
      options: buttonRoundedVariants,
      defaultValue: 'Default',
      table: {
        defaultValue: {
          summary: 'Default',
        },
      },
    },
  },
  args: {
    size: 'M',
    icon: <PlusIcon />,
    variant: 'filled',
    rounded: 'Default',
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
export const Default: Story = {
  args: {
    icon: <PlusIcon />,
  },
};

export const Filled: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <IconButton
          key={rounded}
          icon={<PlusIcon />}
          variant="filled"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const Outlined: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <IconButton
          key={rounded}
          icon={<PlusIcon />}
          variant="outlined"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const Standard: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <IconButton
          key={rounded}
          icon={<PlusIcon />}
          variant="standard"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const Text: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <IconButton
          key={rounded}
          icon={<PlusIcon />}
          variant="text"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const Large: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <IconButton
          key={rounded}
          icon={<PlusIcon />}
          variant="filled"
          size="L"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const Small: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <IconButton
          key={rounded}
          icon={<PlusIcon />}
          variant="filled"
          size="S"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const WithMenu: Story = {
  render: () => {
    const items = [
      {value: 'edit', text: 'Edit', leftIcon: <PencilIcon width={16} height={16}/>},
      {value: 'duplicate', text: 'Duplicate', leftIcon: <PlusIcon width={16} height={16}/>},
      {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
    ];
    return (
      <div className="nb-demo-row">
        <IconButton
          size="S"
          variant="standard"
          rounded="L"
          icon={<EllipsisHorizontalIcon/>}
          aria-label="More left actions"
          menu={{items}}
        />
        <IconButton
          size="S"
          variant="outlined"
          rounded="Default"
          icon={<EllipsisHorizontalIcon/>}
          aria-label="More center actions"
          menu={{items}}
        />
        <IconButton
          size="S"
          variant="filled"
          rounded="R"
          icon={<EllipsisHorizontalIcon/>}
          aria-label="More right actions"
          menu={{items, align: 'end'}}
        />
      </div>
    );
  },
};
