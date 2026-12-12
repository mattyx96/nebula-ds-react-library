import {useState} from 'react';
import {ArrowRightIcon} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button.tsx';
import {Dialog} from '../../components/dialog/Dialog.tsx';
import {ScoopedPanel, type ScoopTitlePlacement} from '../../components/scoopedPanel/ScoopedPanel.tsx';
import {Text} from '../../components/typography/Typography.tsx';
import {useFlash} from '../../components/flash/flashContext.ts';
import {useToast} from '../../components/toast/toastContext.ts';

/**
 * Showcases the shipped Nebula 2.0 `Dialog` (sculpted `ScoopedPanel` hull over
 * a frosted center-luminous backdrop) and `Toast` (two-segment LCARS orbital
 * capsule + Nebula `IconButton rounded="R"`).
 */
export const ScoopedDialogShowcase = () => {
  const [open, setOpen] = useState(false);
  const [titlePlacement, setTitlePlacement] = useState<ScoopTitlePlacement>('outside');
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
            <div className="nb-scooped-panel__bay-row">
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
            <code>ScoopedPanel</code> hull.
          </Text>
        </Dialog>
      </div>

      <div className="nb-lab-dialog-preview">
        <ScoopedPanel
          tabTitle={<Text component="span" variant="header5">Confirm Orbital Burn</Text>}
          titlePlacement={titlePlacement}
          badge="MODAL"
          dockGap={10}
          footerActions={
            <div className="nb-scooped-panel__bay-row">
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
        </ScoopedPanel>
      </div>
    </div>
  );
};

export const OrbitalToastShowcase = () => {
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
          text="+ Warning"
          onClick={() =>
            toast.warning({
              title: 'Reserve threshold',
              description: 'Auxiliary cells at 18% capacity.',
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

      <ScoopedPanel
        tabTitle={<Text component="span" variant="header5">Live Orbital Toast</Text>}
        badge="PORTAL"
      >
        <Text component="p" variant="body2">
          Click any trigger above to fire a real portalled Nebula <code>Toast</code>. Every toast
          now ships as a two-segment LCARS stack: a <code>rounded=&quot;L&quot;</code> orbital
          countdown capsule paired across an <code>8px</code> air gap with a real Nebula{' '}
          <code>&lt;IconButton rounded=&quot;R&quot; /&gt;</code> dismiss cap.
        </Text>
      </ScoopedPanel>
    </div>
  );
};
