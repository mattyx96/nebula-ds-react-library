import type {Meta, StoryObj} from '@storybook/react';
import {Menu, type MenuProps} from '../Menu.tsx';
import {Button} from '../../button/Button.tsx';
import {IconButton} from '../../button/IconButton.tsx';
import {
  menuAlignVariants,
  menuOutlineVariants,
  menuRoundedVariants,
  menuSizeVariants,
  menuVariantVariants,
} from '../../../variants/menu';
import {
  ArrowDownTrayIcon,
  ChevronDownIcon,
  EllipsisHorizontalIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import {useState} from 'react';

const defaultItems = [
  {value: 'edit', text: 'Edit', leftIcon: <PencilIcon width={16} height={16}/>},
  {value: 'duplicate', text: 'Duplicate', leftIcon: <PlusIcon width={16} height={16}/>},
  {value: 'download', text: 'Download', leftIcon: <ArrowDownTrayIcon width={16} height={16}/>},
  {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
];

const meta = {
  title: 'Components/Menu',
  component: Menu,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Responsive dropdown menu (automatically becomes a bottom `Sheet` below `breakpoint` in `mode="auto"`). Supports every `Button` and `IconButton` variant (`filled`, `outlined`, `standard`, `text`), size (`S`, `M`, `L`), rounded cap (`Default`, `R`, `L`), `iconOnly` mode, and `disabled` state.',
          'You can also attach a menu directly to any `<Button menu={{ items, onSelect }} />` or `<IconButton menu={{ items, onSelect }} />`.',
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
      table: {defaultValue: {summary: 'Default'}},
    },
    outline: {
      control: {type: 'inline-radio'},
      options: menuOutlineVariants,
      table: {defaultValue: {summary: '500'}},
    },
    align: {
      control: {type: 'inline-radio'},
      options: menuAlignVariants,
      table: {defaultValue: {summary: 'start'}},
    },
    disabled: {control: 'boolean'},
    trigger: {control: {disable: true}},
    items: {control: {disable: true}},
    icon: {control: {disable: true}},
    leftIcon: {control: {disable: true}},
    rightIcon: {control: {disable: true}},
    indicator: {control: {disable: true}},
  },
  args: {
    text: 'Actions',
    size: 'M',
    variant: 'filled',
    rounded: 'Default',
    outline: '500',
    align: 'start',
    disabled: false,
    indicator: <ChevronDownIcon width={16} height={16}/>,
    items: defaultItems,
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const ButtonAndIconButtonIntegration: Story = {
  render: () => (
    <div className="nb-demo-row">
      <Button
        variant="standard"
        rounded="L"
        text="File"
        menu={{items: defaultItems}}
      />
      <Button
        variant="outlined"
        rounded="Default"
        text="Export"
        menu={{items: defaultItems}}
      />
      <Button
        variant="filled"
        rounded="Default"
        text="Actions"
        menu={{items: defaultItems}}
      />
      <IconButton
        variant="standard"
        rounded="R"
        icon={<EllipsisHorizontalIcon/>}
        aria-label="More actions"
        menu={{items: defaultItems, align: 'end'}}
      />
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="nb-demo-row">
      {menuVariantVariants.map((variant) => (
        <Menu
          key={variant}
          text={variant}
          variant={variant}
          indicator={<ChevronDownIcon width={16} height={16}/>}
          items={defaultItems}
        />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="nb-demo-row">
      {menuSizeVariants.map((size) => (
        <Menu
          key={size}
          text={`Size ${size}`}
          size={size}
          indicator={<ChevronDownIcon width={16} height={16}/>}
          items={defaultItems}
        />
      ))}
    </div>
  ),
};

export const RoundedCorners: Story = {
  render: () => (
    <div className="nb-demo-row">
      {menuRoundedVariants.map((rounded) => (
        <Menu
          key={rounded}
          text={String(rounded)}
          rounded={rounded}
          indicator={<ChevronDownIcon width={16} height={16}/>}
          items={defaultItems}
        />
      ))}
    </div>
  ),
};

export const WithSeparators: Story = {
  render: (args) => (
    <Menu
      {...args}
      items={[
        {value: 'new', text: 'New File', leftIcon: <PlusIcon width={16} height={16}/>},
        {value: 'separator-1', separator: true},
        {value: 'edit', text: 'Edit', leftIcon: <PencilIcon width={16} height={16}/>},
        {value: 'duplicate', text: 'Duplicate'},
        {value: 'separator-2', separator: true},
        {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
      ]}
    />
  ),
};

export const Selection = {
  render: () => {
    const [lastSelected, setLastSelected] = useState<string>('none');
    const [open, setOpen] = useState(false);

    return (
      <div className="nb-demo-col">
        <Menu
          text="Select an option"
          variant="outlined"
          open={open}
          onOpenChange={setOpen}
          onSelect={(value) => setLastSelected(value)}
          indicator={<ChevronDownIcon width={16} height={16}/>}
          items={[
            {value: 'option-1', text: 'Option 1'},
            {value: 'option-2', text: 'Option 2'},
            {value: 'option-3', text: 'Option 3'},
          ]}
        />
        <span>Last selected: {lastSelected}</span>
      </div>
    );
  },
} satisfies StoryObj<MenuProps>;
