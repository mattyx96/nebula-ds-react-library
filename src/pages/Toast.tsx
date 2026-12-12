import {useCallback, useEffect, useRef} from 'react';
import {Button} from '../components/button/Button.tsx';
import {useToast} from '../components/toast/toastContext.ts';
import {useFlash} from '../components/flash/flashContext.ts';
import {Text} from '../components/typography/Typography.tsx';

export const ToastPage = () => {
  const toast = useToast();
  const {flash} = useFlash();
  const firedRef = useRef(false);

  const fire = useCallback(
    (type: 'info' | 'success' | 'error' | 'warning' | 'loading') => {
      const titles: Record<string, string> = {
        info: 'New hail received',
        success: 'Changes saved',
        error: 'Connection lost',
        warning: 'Fuel reserve low',
        loading: 'Warping…',
      };
      toast.create({
        title: titles[type],
        description: `A ${type} toast fired from the Nebula Style Lab.`,
        type,
        duration: type === 'loading' ? 4000 : undefined,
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
          Toast Notifications
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Mounted via the document-root ToastProvider so toasts automatically inherit the active
          theme and style proposition.
        </Text>
      </div>

      <div className="nb-demo-menu__row">
        <Button
          variant="filled"
          rounded="R"
          text="Success + Flash"
          onClick={() => {
            flash('success');
            fire('success');
          }}
        />
        <Button variant="standard" text="Info" onClick={() => fire('info')}/>
        <Button
          variant="outlined"
          text="Error + Flash"
          onClick={() => {
            flash('error');
            fire('error');
          }}
        />
        <Button variant="outlined" text="Warning" onClick={() => fire('warning')}/>
        <Button variant="standard" text="Loading" onClick={() => fire('loading')}/>
      </div>
      <div className="nb-demo-menu__row" style={{marginTop: 'var(--nb-4)'}}>
        <Button variant="standard" size="S" text="Dismiss all" onClick={() => toast.dismiss()}/>
        <Button variant="standard" size="S" text="Remove all" onClick={() => toast.remove()}/>
      </div>
    </section>
  );
};