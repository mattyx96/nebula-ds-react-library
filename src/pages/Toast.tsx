import {useCallback, useEffect, useRef} from 'react';
import {XMarkIcon} from '@heroicons/react/24/solid';
import {Button} from '../components/button/Button.tsx';
import {useToast} from '../components/toast/toastContext.ts';
import {useFlash} from '../components/flash/flashContext.ts';
import {Text} from '../components/typography/Typography.tsx';
import {toastVariants, type ToastType} from '../variants/toast';

const SPECIMENS: {type: ToastType; title: string; description: string; action?: string}[] = [
  {type: 'info', title: 'Subspace hail', description: 'Incoming telemetry packet from Relay 09.'},
  {type: 'success', title: 'Docking sealed', description: 'Airlock pressure nominal at 101.3 kPa.'},
  {type: 'warning', title: 'Reserve threshold', description: 'Auxiliary cells dropped to 18% capacity.'},
  {
    type: 'error',
    title: 'Containment fault',
    description: 'Warp manifold check failed on Deck 04.',
    action: 'Retry',
  },
  {type: 'loading', title: 'Syncing star charts', description: 'Downloading Sector 001 ephemeris…'},
];

export const ToastPage = () => {
  const toast = useToast();
  const {flash} = useFlash();
  const firedRef = useRef(false);

  const fire = useCallback(
    (type: ToastType) => {
      const specimen = SPECIMENS.find((item) => item.type === type) ?? SPECIMENS[0];
      toast.create({
        title: specimen.title,
        description: specimen.description,
        type,
        duration: type === 'loading' ? 4000 : undefined,
        action: specimen.action
          ? {
              label: specimen.action,
              onClick: () => toast.success({title: 'Manifold stabilized'}),
            }
          : undefined,
      });
    },
    [toast]
  );

  useEffect(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    const timer = window.setTimeout(() => fire('success'), 180);
    return () => window.clearTimeout(timer);
  }, [fire]);

  return (
    <section className="nb-demo-menu__section">
      <div className="nb-demo-page-header" style={{marginBottom: 'var(--nb-5)'}}>
        <Text component="h1" variant="header2">
          LCARS Elbow Toast Notifications
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Minimal 8px concentric LCARS elbow framing a flat elevated ceramic card. Mounted via the
          document-root ToastProvider so portalled toasts inherit the active theme and preset.
        </Text>
      </div>

      <div className="nb-demo-menu__row">
        <Button
          variant="standard"
          rounded="L"
          text="Info"
          onClick={() => fire('info')}
        />
        <Button
          variant="outlined"
          text="Warning"
          onClick={() => fire('warning')}
        />
        <Button
          variant="outlined"
          text="Error + Flash"
          onClick={() => {
            flash('error');
            fire('error');
          }}
        />
        <Button
          variant="standard"
          text="Loading"
          onClick={() => fire('loading')}
        />
        <Button
          variant="filled"
          rounded="R"
          text="Success + Flash"
          onClick={() => {
            flash('success');
            fire('success');
          }}
        />
      </div>
      <div className="nb-demo-menu__row" style={{marginTop: 'var(--nb-4)'}}>
        <Button
          variant="standard"
          size="S"
          rounded="L"
          text="Dismiss all"
          onClick={() => toast.dismiss()}
        />
        <Button
          variant="standard"
          size="S"
          rounded="R"
          text="Remove all"
          onClick={() => toast.remove()}
        />
      </div>

      <div className="nb-demo-col" style={{marginTop: 'var(--nb-7)'}}>
        {SPECIMENS.map((specimen) => (
          <div
            key={specimen.type}
            className={toastVariants({type: specimen.type})}
            data-state="open"
            role="status"
          >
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
                  <h3 className="nb-toast__title">{specimen.title}</h3>
                  <p className="nb-toast__description">{specimen.description}</p>
                </div>
                <div className="nb-toast__controls">
                  {specimen.action && (
                    <Button
                      size="S"
                      variant="standard"
                      rounded="R"
                      text={specimen.action}
                      onClick={() => fire('success')}
                    />
                  )}
                  <button
                    type="button"
                    className="nb-toast__close"
                    aria-label="Dismiss"
                    onClick={() => fire(specimen.type)}
                  >
                    <XMarkIcon width={14} height={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
