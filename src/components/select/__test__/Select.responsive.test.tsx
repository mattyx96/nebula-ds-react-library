import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {Select} from '../Select.tsx';
import * as breakpointHook from '../../../hook/useBreakpoint';

vi.mock('../../../hook/useBreakpoint', () => ({
  useBreakpoint: vi.fn(),
}));

const mockUseBreakpoint = vi.mocked(breakpointHook.useBreakpoint);

const desktopBreakpoint = {
  current: 'lg',
  isDesktop: true,
  isMobile: false,
  isTablet: false,
} as ReturnType<typeof breakpointHook.useBreakpoint>;

const mobileBreakpoint = {
  current: 'sm',
  isDesktop: false,
  isMobile: true,
  isTablet: false,
} as ReturnType<typeof breakpointHook.useBreakpoint>;

const items = [
  {label: 'Low', value: 'low'},
  {label: 'Normal', value: 'normal'},
  {label: 'Critical', value: 'critical'},
];

describe('Select (responsive)', () => {
  beforeEach(() => {
    mockUseBreakpoint.mockReturnValue(desktopBreakpoint);
  });

  it('renders a dropdown on desktop by default', () => {
    render(<Select label="Priority" items={items}/>);

    expect(screen.getByRole('listbox', {hidden: true})).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders a bottom sheet below the breakpoint by default and selects an item', async () => {
    mockUseBreakpoint.mockReturnValue(mobileBreakpoint);
    const onValueChange = vi.fn();
    const onSelect = vi.fn();

    render(
      <Select
        label="Priority"
        items={items}
        defaultValue={['normal']}
        onValueChange={onValueChange}
        onSelect={onSelect}
      />
    );

    const trigger = screen.getByRole('button', {name: 'Priority'});
    expect(trigger).toHaveTextContent('Normal');
    fireEvent.click(trigger);

    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(dialog).not.toHaveAttribute('hidden'));

    const criticalOption = screen.getByRole('option', {name: 'Critical'});
    fireEvent.click(criticalOption);

    await waitFor(() => {
      expect(onSelect).toHaveBeenCalledWith('critical');
      expect(onValueChange).toHaveBeenCalledWith(['critical']);
    });
    expect(trigger).toHaveTextContent('Critical');
    await waitFor(() =>
      expect(screen.getByRole('dialog', {hidden: true})).toHaveAttribute('hidden')
    );
  });

  it('supports multiple selection in sheet mode without closing on each tap', async () => {
    mockUseBreakpoint.mockReturnValue(mobileBreakpoint);
    const onValueChange = vi.fn();

    render(<Select label="Priorities" multiple items={items} onValueChange={onValueChange}/>);

    fireEvent.click(screen.getByRole('button', {name: 'Priorities'}));
    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(dialog).not.toHaveAttribute('hidden'));

    fireEvent.click(screen.getByRole('option', {name: 'Low'}));
    fireEvent.click(screen.getByRole('option', {name: 'Critical'}));

    expect(onValueChange).toHaveBeenLastCalledWith(['low', 'critical']);
    expect(dialog).not.toHaveAttribute('hidden');
  });

  it('mode="sheet" forces the bottom sheet on desktop', async () => {
    render(<Select label="Priority" mode="sheet" items={items}/>);

    fireEvent.click(screen.getByRole('button', {name: 'Priority'}));

    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(dialog).not.toHaveAttribute('hidden'));
  });

  it('mode="select" forces the dropdown on mobile', () => {
    mockUseBreakpoint.mockReturnValue(mobileBreakpoint);

    render(<Select label="Priority" mode="select" items={items}/>);

    expect(screen.getByRole('listbox', {hidden: true})).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('breakpoint prop controls the switch point', () => {
    mockUseBreakpoint.mockReturnValue({
      ...desktopBreakpoint,
      current: 'lg',
    });

    render(<Select label="Priority" breakpoint="xl" items={items}/>);

    expect(screen.getByRole('dialog', {hidden: true})).toBeInTheDocument();
  });
});
