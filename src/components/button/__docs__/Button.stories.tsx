import type {Meta, StoryObj} from '@storybook/react';
import {PencilIcon, PlusIcon, TrashIcon} from '@heroicons/react/24/solid';
import {Button} from '../Button.tsx';
import {buttonRoundedVariants, buttonSizeVariants, buttonVariantVariants} from '../../../variants/button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction
const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'The action button. Variant roles are fixed: **`filled`** is the single primary action per view or panel, **`standard`** is the default for secondary actions and groups, **`outlined`** adds tertiary emphasis, **`text`** is for inline/quiet actions.',
          'Horizontal stacks must form either a **full pill** (`< - - >`: `L`, `Default`…, `R`) or a **half-pill** (`- - >` / `< - -`) — never point a heavy rounded cap inward into a sibling.',
          'Pass `menu={{ items, onSelect }}` to turn any Button variant into a responsive dropdown / mobile-sheet trigger.',
          'Renders `<button type="button">` — pass `type="submit"` inside forms. There is no `href` prop; wrap the button in `<a>` for links.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    size: {
      control: {type: 'inline-radio'},
      options: buttonSizeVariants,
      table: {
        defaultValue: {
          summary: 'M',
        },
      },
    },
    leftIcon: {
      control: {type: 'select'},
      options: [undefined, <PlusIcon key="icon"/>],
    },
    rightIcon: {
      control: {type: 'select'},
      options: [undefined, <PlusIcon key="icon"/>],
    },
    variant: {
      control: {type: 'inline-radio'},
      defaultValue: 'filled',
      options: buttonVariantVariants,
      table: {
        defaultValue: {
          summary: 'filled',
        },
      },
    },
    rounded: {
      control: {type: 'inline-radio'},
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
    text: 'Button',
    size: 'M',
    variant: 'filled',
    rounded: 'Default',
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
export const Default: Story = {
  args: {
    text: 'Button',
  },
};

export const Filled: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <Button
          key={rounded}
          text="Button"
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
        <Button
          key={rounded}
          text="Button"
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
        <Button
          key={rounded}
          text="Button"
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
        <Button key={rounded} text="Button" variant="text" rounded={rounded}/>
      ))}
    </div>
  ),
};

export const Large: Story = {
  render: () => (
    <div className="nb-demo-row">
      {buttonRoundedVariants.map((rounded) => (
        <Button
          key={rounded}
          text="Button"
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
        <Button
          key={rounded}
          text="Button"
          variant="filled"
          size="S"
          rounded={rounded}
        />
      ))}
    </div>
  ),
};

export const HorizontalStacking: Story = {
  render: () => (
    <div className="nb-demo-col">
      <div className="nb-demo-row">
        <Button size="S" variant="standard" rounded="L" text="Overview"/>
        <Button size="S" variant="standard" rounded="Default" text="Logs"/>
        <Button size="S" variant="filled" rounded="R" text="Deploy"/>
      </div>
      <div className="nb-demo-row">
        <Button size="S" variant="standard" rounded="Default" text="Discard"/>
        <Button size="S" variant="standard" rounded="Default" text="Reset"/>
        <Button size="S" variant="filled" rounded="R" text="Commit"/>
      </div>
    </div>
  ),
};

export const WithMenu: Story = {
  render: () => {
    const items = [
      {value: 'edit', text: 'Edit', leftIcon: <PencilIcon width={16} height={16}/>},
      {value: 'new', text: 'Duplicate', leftIcon: <PlusIcon width={16} height={16}/>},
      {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
    ];
    return (
      <div className="nb-demo-row">
        <Button size="S" variant="standard" rounded="L" text="File" menu={{items}}/>
        <Button size="S" variant="outlined" rounded="Default" text="Export" menu={{items}}/>
        <Button size="S" variant="filled" rounded="R" text="Actions" menu={{items}}/>
      </div>
    );
  },
};
