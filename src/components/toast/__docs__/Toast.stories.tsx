import type {Meta, StoryObj} from '@storybook/react';
import {XMarkIcon} from '@heroicons/react/24/solid';
import {Button} from '../../button/Button';
import {Toaster, ToastProvider} from '../Toast.tsx';
import {createToastStore, useToast} from '../toastContext.ts';
import {Text} from '../../typography/Typography';
import {
  toastPlacementVariants,
  toastTypeVariants,
  toastVariants,
} from '../../../variants/toast';

type ToastType = (typeof toastTypeVariants)[number];

const TITLES: Record<ToastType, string> = {
  info: 'Subspace hail',
  success: 'Docking sealed',
  warning: 'Reserve threshold',
  error: 'Containment fault',
  loading: 'Syncing star charts',
};

const DESCRIPTIONS: Record<ToastType, string> = {
  info: 'Incoming telemetry packet from Relay 09.',
  success: 'Airlock pressure nominal at 101.3 kPa.',
  warning: 'Auxiliary cells dropped to 18% capacity.',
  error: 'Warp manifold check failed on Deck 04.',
  loading: 'Downloading Sector 001 ephemeris…',
};

const ToastDemo = () => {
  const toast = useToast();

  const fire = (type: ToastType) => {
    toast.create({
      title: TITLES[type],
      description: DESCRIPTIONS[type],
      type,
      duration: type === 'loading' ? 4000 : undefined,
    });
  };

  return (
    <div className="nb-demo-col">
      <Text component="h6" variant="header6">
        Fire LCARS Elbow toasts
      </Text>
      <div className="nb-demo-menu__row">
        {toastTypeVariants.map((type, index, arr) => (
          <Button
            key={type}
            size="S"
            variant={type === 'error' ? 'outlined' : 'standard'}
            rounded={index === 0 ? 'L' : index === arr.length - 1 ? 'R' : 'Default'}
            text={type}
            onClick={() => fire(type)}
          />
        ))}
      </div>
      <div className="nb-demo-menu__row">
        <Button
          size="S"
          variant="filled"
          rounded="L"
          text="With action"
          onClick={() =>
            toast.create({
              title: 'Deploy update?',
              description: 'Crew is requesting permission to install patch 4.2.',
              type: 'warning',
              closable: true,
              action: {
                label: 'Deploy',
                onClick: () =>
                  toast.success({
                    title: 'Update deployed',
                    description: 'Patch 4.2 verified across all decks.',
                  }),
              },
            })
          }
        />
        <Button
          size="S"
          variant="standard"
          text="Dismiss all"
          onClick={() => toast.dismiss()}
        />
        <Button
          size="S"
          variant="standard"
          rounded="R"
          text="Remove all"
          onClick={() => toast.remove()}
        />
      </div>
      <Text component="span" variant="body3">
        Toggle the theme or style preset in the toolbar, then trigger a toast to inspect the
        portalled viewport.
      </Text>
    </div>
  );
};

const StaticToastSpecimen = ({
  type,
  actionLabel,
}: {
  type: ToastType;
  actionLabel?: string;
}) => (
  <div className={toastVariants({type})} data-state="open" role="status">
    <div className="nb-toast__top" aria-hidden="true">
      <svg
        className="nb-toast__corner"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path d="M0 20 A20 20 0 0 1 20 0 L20 8 A12 12 0 0 0 8 20 Z" />
      </svg>
      <div className="nb-toast__bar" />
    </div>
    <div className="nb-toast__lower">
      <div className="nb-toast__spine" aria-hidden="true" />
      <div className="nb-toast__body">
        <div className="nb-toast__copy">
          <h3 className="nb-toast__title">{TITLES[type]}</h3>
          <p className="nb-toast__description">{DESCRIPTIONS[type]}</p>
        </div>
        <div className="nb-toast__controls">
          {actionLabel && (
            <Button size="S" variant="standard" rounded="R" text={actionLabel} />
          )}
          <button type="button" className="nb-toast__close" aria-label="Dismiss">
            <XMarkIcon width={14} height={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </div>
);

const ActionDemo = () => {
  const toast = useToast();

  return (
    <div className="nb-demo-col">
      <Text component="h6" variant="header6">
        Actionable toast
      </Text>
      <div className="nb-demo-menu__row">
        <Button
          size="S"
          variant="filled"
          rounded="R"
          text="Request patch deploy"
          onClick={() =>
            toast.create({
              title: 'Containment fault',
              description: 'Warp manifold check failed on Deck 04.',
              type: 'error',
              closable: true,
              action: {
                label: 'Retry',
                onClick: () =>
                  toast.success({
                    title: 'Manifold stabilized',
                    description: 'Deck 04 telemetry nominal.',
                  }),
              },
            })
          }
        />
      </div>
      <Text component="span" variant="body3">
        Passing <code>action: {'{ label, onClick }'}</code> renders a real Nebula{' '}
        <code>Button size=&quot;S&quot; rounded=&quot;R&quot;</code> inline beside the quiet dismiss
        trigger.
      </Text>
    </div>
  );
};

const OverlapDemo = () => {
  const toast = useToast();

  const fireBurst = () => {
    toast.info({title: TITLES.info, description: DESCRIPTIONS.info});
    toast.warning({title: TITLES.warning, description: DESCRIPTIONS.warning});
    toast.success({title: TITLES.success, description: DESCRIPTIONS.success});
  };

  return (
    <div className="nb-demo-col">
      <Text component="h6" variant="header6">
        Overlapping toast queue
      </Text>
      <div className="nb-demo-menu__row">
        <Button
          size="S"
          variant="filled"
          rounded="L"
          text="Fire 3 toasts"
          onClick={fireBurst}
        />
        <Button
          size="S"
          variant="standard"
          rounded="R"
          text="Dismiss all"
          onClick={() => toast.dismiss()}
        />
      </div>
      <Text component="span" variant="body3">
        With <code>overlap</code> enabled, queued LCARS Elbows collapse into a compact card stack
        that fans out on hover.
      </Text>
    </div>
  );
};

const meta = {
  title: 'Components/Toast',
  component: ToastProvider,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component: [
          'Toast notifications powered by `@zag-js/toast`, rendered as a **Minimal LCARS Elbow**: a constant-width `8px` concentric tone sweep (`r=20` outer / `r=12` inner) framing a flat elevated ceramic card with an optional inline Nebula `Button` action and quiet dismiss trigger.',
          'The documented surface is the **hook**, not the provider component: `useToast()` exposes `.create({...})`, `.success/.error/.warning/.info/.loading({...})`, `.dismiss()` and `.remove()`.',
          'Mount once at the app root via `<ToastProvider placement overlap max>` (default `bottom-end`) inside `ThemeProvider > FlashProvider`, or create a module-scope store with `createToastStore({ placement })` + one `<Toaster store={store} />` for non-React callers.',
          'Pair with `flash(...)` on submit results: `flash` gives the whole-UI ambient cue while `toast` delivers the readable message.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    placement: {
      control: {type: 'inline-radio'},
      options: toastPlacementVariants,
      table: {defaultValue: {summary: 'bottom-end'}},
    },
    overlap: {control: {type: 'boolean'}},
    max: {control: {type: 'number'}},
  },
  args: {
    placement: 'bottom-end',
    overlap: false,
  },
} satisfies Meta<typeof ToastProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      source: {
        code: `import {ThemeProvider, FlashProvider, ToastProvider, useToast, Button} from 'nebula-ds-react-library';

// 1. Mount providers once at the root:
<ThemeProvider theme="light" target="document">
  <FlashProvider>
    <ToastProvider placement="bottom-end">
      <App />
    </ToastProvider>
  </FlashProvider>
</ThemeProvider>

// 2. Fire toasts from any component:
const toast = useToast();

toast.success({title: 'Docking sealed', description: 'Airlock pressure nominal at 101.3 kPa.'});
toast.error({title: 'Containment fault', description: 'Warp manifold check failed on Deck 04.'});
toast.info({title: 'Subspace hail', description: 'Incoming telemetry packet from Relay 09.'});
toast.warning({title: 'Reserve threshold', description: 'Auxiliary cells dropped to 18% capacity.'});`,
      },
    },
  },
  render: (args) => (
    <ToastProvider {...args}>
      <ToastDemo />
    </ToastProvider>
  ),
};

export const AllTones: Story = {
  render: () => (
    <div className="nb-demo-col">
      <StaticToastSpecimen type="info" />
      <StaticToastSpecimen type="success" />
      <StaticToastSpecimen type="warning" />
      <StaticToastSpecimen type="error" actionLabel="Retry" />
      <StaticToastSpecimen type="loading" />
    </div>
  ),
  parameters: {
    controls: {disable: true},
    docs: {
      description: {
        story:
          'Static specimen of every LCARS Elbow tone (`info`, `success`, `warning`, `error` with inline action button, and pulsing `loading`) so all five variants can be compared side by side in Light and Dark themes.',
      },
    },
  },
};

export const WithAction: Story = {
  render: () => (
    <ToastProvider placement="bottom-end">
      <ActionDemo />
    </ToastProvider>
  ),
  parameters: {
    controls: {disable: true},
    docs: {
      description: {
        story:
          'Demonstrates the `action: { label, onClick }` option — renders a real Nebula `Button` inside the ceramic card beside the quiet dismiss trigger.',
      },
      source: {
        code: `const toast = useToast();

toast.create({
  type: 'error',
  title: 'Containment fault',
  description: 'Warp manifold check failed on Deck 04.',
  closable: true,
  action: {
    label: 'Retry',
    onClick: () => toast.success({title: 'Manifold stabilized', description: 'Deck 04 telemetry nominal.'}),
  },
});`,
      },
    },
  },
};

export const OverlapMode: Story = {
  render: () => (
    <ToastProvider placement="bottom-end" overlap>
      <OverlapDemo />
    </ToastProvider>
  ),
  parameters: {
    controls: {disable: true},
    docs: {
      description: {
        story: '`overlap` collapses queued toasts into a compact stack that expands on hover.',
      },
      source: {
        code: `<ToastProvider placement="bottom-end" overlap>
  <App />
</ToastProvider>`,
      },
    },
  },
};

// Module-level store: toasts can be fired from anywhere (no provider).
const globalStore = createToastStore({placement: 'bottom-end'});

const StandaloneDemo = () => {
  const toast = useToast(globalStore);

  return (
    <div className="nb-demo-col">
      <Text component="h6" variant="header6">
        Standalone Toaster (no provider)
      </Text>
      <div className="nb-demo-menu__row">
        <Button
          size="S"
          variant="standard"
          rounded="R"
          text="Fire from store"
          onClick={() =>
            toast.success({
              title: 'Standalone toast',
              description: 'Fired via createToastStore() without <ToastProvider>.',
            })
          }
        />
      </div>
      <Text component="span" variant="body3">
        The store is created at module scope with <code>createToastStore()</code>; the{' '}
        <code>&lt;Toaster store={'{…}'} /&gt;</code> viewport is mounted once. Ideal for firing
        toasts from non-React modules.
      </Text>
    </div>
  );
};

export const StandaloneToaster: Story = {
  render: () => (
    <>
      <StandaloneDemo />
      <Toaster store={globalStore} />
    </>
  ),
  parameters: {
    controls: {disable: true},
    docs: {
      description: {
        story:
          'Provider-free usage: create a store at module scope, mount a single `<Toaster store={store} />`, and fire toasts from anywhere — even outside React.',
      },
      source: {
        code: `import {createToastStore, Toaster, useToast} from 'nebula-ds-react-library';

// Module scope (usable outside React):
const toastStore = createToastStore({placement: 'bottom-end'});
toastStore.success({title: 'Standalone toast', description: 'Fired without <ToastProvider>.'});

// Mount once in your root layout:
<Toaster store={toastStore} />

// Or inside React components:
const toast = useToast(toastStore);`,
      },
    },
  },
};
