import {useState} from 'react';
import {ChevronDownIcon} from '@heroicons/react/24/solid';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';
import {Button} from '../components/button/Button.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {Menu} from '../components/menu/Menu.tsx';

export const FlashPage = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [repeats, setRepeats] = useState(2);

  const submitWithError = () => {
    flash('error', {repeats});
    toast.error({title: 'Validation error', description: 'Check highlighted telemetry fields.'});
  };
  const submitWithSuccess = () => {
    flash('success', {repeats});
    toast.success({title: 'Transmission sent', description: 'Command acknowledged.'});
  };

  return (
    <div className="nb-demo-flash">
      <div className="nb-demo-page-header" style={{marginBottom: 'var(--nb-5)'}}>
        <Text component="h1" variant="header2">
          Flash Feedback
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Whole-UI color blink paired with Toast notifications. Token roles stay intact so the
          entire interface remains legible during the alert.
        </Text>
      </div>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header3" className="nb-demo-menu__title">
          Trigger Controls
        </Text>
        <div className="nb-demo-menu__row">
          <Button variant="filled" rounded="R" text="Flash success" onClick={submitWithSuccess}/>
          <Button variant="outlined" text="Flash error" onClick={submitWithError}/>
          <Text component="span" variant="body2">Repeats:</Text>
          {[1, 2, 3].map((n) => (
            <Button
              key={n}
              size="S"
              variant={repeats === n ? 'outlined' : 'standard'}
              text={String(n)}
              onClick={() => setRepeats(n)}
            />
          ))}
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header3" className="nb-demo-menu__title">
          Mock Panel Composition
        </Text>
        <div className="nb-demo-flash__form">
          <Panel
            surface="elevated"
            outline="200"
            renderTitle={<Text component="h3" variant="header6">Submit telemetry</Text>}
            renderActions={
              <div className="nb-recipe-actions">
                <Button variant="standard" size="S" text="Cancel"/>
                <Button variant="filled" size="S" rounded="R" text="Submit" onClick={submitWithError}/>
              </div>
            }
          >
            <Text component="p" variant="body2">
              This panel, the buttons, the menu, and the whole page flash together
              when feedback is triggered — the token roles stay intact so the UI
              remains recognizable, only the hue changes.
            </Text>
            <div className="nb-demo-menu__row">
              <Menu
                text="Actions"
                indicator={<ChevronDownIcon width={16} height={16}/>}
                items={[
                  {value: 'edit', text: 'Edit'},
                  {value: 'duplicate', text: 'Duplicate'},
                  {value: 'delete', text: 'Delete'},
                ]}
              />
              <Button variant="outlined" size="S" text="Simulate error" onClick={submitWithError}/>
              <Button variant="outlined" size="S" text="Simulate success" onClick={submitWithSuccess}/>
            </div>
          </Panel>
        </div>
      </section>
    </div>
  );
};
