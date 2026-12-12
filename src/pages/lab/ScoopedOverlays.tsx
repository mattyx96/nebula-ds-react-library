import {useState} from 'react';
import {ArrowRightIcon} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button.tsx';
import {Dialog} from '../../components/dialog/Dialog.tsx';
import {Panel, type PanelTitlePlacement} from '../../components/panel/Panel.tsx';
import {Text} from '../../components/typography/Typography.tsx';
import {useFlash} from '../../components/flash/flashContext.ts';
import {useToast} from '../../components/toast/toastContext.ts';

/**
 * Showcases the shipped Nebula 2.0 `Dialog` (sculpted `Panel` hull over
 * a frosted center-luminous backdrop) and `Toast` (Minimal LCARS Elbow
 * framing a flat ceramic card).
 */
export const ScoopedDialogShowcase = () => {
  const [open, setOpen] = useState(false);
  const [titlePlacement, setTitlePlacement] = useState<PanelTitlePlacement>('outside');
  const {flash} = useFlash();
  const toast = useToast();

  return (
    <div className="nb-lab-overlay-card">
      <div className="nb-demo-menu__row">
        <Button
          size="S"
          variant="standard"
          rounded="Default"
          text={titlePlacement === 'outside' ? 'Title: Outside' : 'Title: Inside'}
          onClick={() =>
            setTitlePlacement((prev) => (prev === 'outside' ? 'inside' : 'outside'))
          }
        />
        <Dialog
          open={open}
          onOpenChange={setOpen}
          size="S"
          variant="filled"
          rounded="R"
          text="Launch live modal"
          title="Confirm Orbital Burn"
          badge="MODAL"
          titlePlacement={titlePlacement}
          description="Thrusters will fire for 14.2 seconds to circularize orbit at 420 km."
          footerActions={
            <div className="nb-panel__bay-row">
              <Button
                size="S"
                variant="standard"
                text="Cancel"
                onClick={() => setOpen(false)}
              />
              <Button
                size="S"
                variant="filled"
                rounded="R"
                rightIcon={<ArrowRightIcon/>}
                text="Execute"
                onClick={() => {
                  setOpen(false);
                  flash('success');
                  toast.success({
                    title: 'Orbital burn confirmed',
                    description: 'Circularizing at 420 km apogee.',
                  });
                }}
              />
            </div>
          }
        >
          <Text component="p" variant="body3">
            This is the real shipped <code>Dialog</code> component — Zag.js focus trapping, Escape
            handling, frosted center-luminous backdrop, and a consistent-corner{' '}
            <code>Panel</code> hull.
          </Text>
        </Dialog>
      </div>

      <div className="nb-lab-dialog-preview">
        <Panel
          title="Confirm Orbital Burn"
          titlePlacement={titlePlacement}
          badge="MODAL"
          dockGap={10}
          footerActions={
            <div className="nb-panel__bay-row">
              <Button size="S" variant="standard" text="Cancel"/>
              <Button
                size="S"
                variant="filled"
                rounded="R"
                rightIcon={<ArrowRightIcon/>}
                text="Execute"
                onClick={() => {
                  flash('success');
                  toast.success({title: 'Burn executed'});
                }}
              />
            </div>
          }
        >
          <Text component="p" variant="body2">
            Inline preview of the modal hull geometry. Click <strong>Launch live modal</strong>{' '}
            above to test the frosted center-luminous overlay in Light or Dark mode.
          </Text>
        </Panel>
      </div>
    </div>
  );
};

export const LcarsToastShowcase = () => {
  const toast = useToast();

  return (
    <div className="nb-lab-overlay-card">
      <div className="nb-demo-menu__row">
        <Button
          size="S"
          variant="standard"
          rounded="L"
          text="+ Info"
          onClick={() =>
            toast.info({
              title: 'Subspace hail',
              description: 'Incoming packet from Relay 09.',
            })
          }
        />
        <Button
          size="S"
          variant="outlined"
          rounded="Default"
          text="+ Error"
          onClick={() =>
            toast.create({
              type: 'error',
              title: 'Containment fault',
              description: 'Warp manifold check failed on Deck 04.',
              action: {
                label: 'Retry',
                onClick: () => toast.success({title: 'Manifold stabilized'}),
              },
            })
          }
        />
        <Button
          size="S"
          variant="filled"
          rounded="R"
          text="+ Success"
          onClick={() =>
            toast.success({
              title: 'Docking sealed',
              description: 'Airlock pressure nominal at 101.3 kPa.',
            })
          }
        />
      </div>

      <Panel
        title="Live LCARS Elbow Toast"
        badge="PORTAL"
      >
        <Text component="p" variant="body2">
          Click any trigger above to fire a real portalled Nebula <code>Toast</code>. Every toast
          ships as a slim, constant-width <code>8px</code> concentric LCARS elbow framing a flat
          ceramic card, with an optional inline Nebula <code>Button</code> action and quiet dismiss
          trigger.
        </Text>
      </Panel>
    </div>
  );
};
