import type {Meta, StoryObj} from '@storybook/react';
import {EvolutionBlogPage} from '../pages/EvolutionBlogPage.tsx';
import {FlashProvider} from '../components/flash/FlashProvider.tsx';
import {ToastProvider} from '../components/toast/Toast.tsx';
import '../pages/lab/component-lab.css';

const meta = {
  title: 'Foundations/2.0 Evolution Story',
  component: EvolutionBlogPage,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Interactive retrospective remembering Classic Nebula (v0.3) alongside live Nebula 2.0 Apollo Ceramic specimens, unified sculpted Panel geometry, button stacking rules, tactile controls, frosted Dialogs, and orbital Toasts.',
      },
    },
  },
  argTypes: {
    onNavigate: {control: false},
  },
} satisfies Meta<typeof EvolutionBlogPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Retrospective: Story = {
  args: {
    onNavigate: () => {},
  },
  render: () => (
    <FlashProvider>
      <ToastProvider placement="bottom-end">
        <EvolutionBlogPage onNavigate={() => {}}/>
      </ToastProvider>
    </FlashProvider>
  ),
};
