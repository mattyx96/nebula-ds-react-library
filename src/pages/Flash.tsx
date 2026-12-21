import {useState} from 'react';
import {
  CheckCircleIcon,
  EllipsisHorizontalIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/solid';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';
import {Button} from '../components/button/Button.tsx';
import {Grid} from '../components/grid/Grid.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {SegmentedControl} from '../components/segmentedControl/SegmentedControl.tsx';
import {Switch} from '../components/switch/Switch.tsx';
import {Text} from '../components/typography/Typography.tsx';

export const FlashPage = () => {
  const {flash} = useFlash();
  const toast = useToast();
  const [repeats, setRepeats] = useState('2');
  const [duration, setDuration] = useState('100');
  const [pairToast, setPairToast] = useState(true);

  const trigger = (tone: 'error' | 'success') => {
    const opts = {repeats: Number(repeats), duration: Number(duration)};
    flash(tone, opts);
    if (!pairToast) return;
    if (tone === 'error') {
      toast.error({
        title: 'Validation error',
        description: `Error pulse (${opts.repeats}× · ${opts.duration}ms).`,
      });
    } else {
      toast.success({
        title: 'Transmission sent',
        description: `Success pulse (${opts.repeats}× · ${opts.duration}ms).`,
      });
    }
  };

  return (
    <div className="nb-demo-col">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Flash Feedback
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Whole-UI color blink paired with LCARS Elbow Toast notifications. Every Nebula 2.0 surface
          token — sculpted Panel hulls, flat cards, tactile controls, borders, and inks — shifts
          together while preserving contrast.
        </Text>
      </div>

      <Panel
        title="Bridge Alert Console"
        headerActions={
          <Button
            size="S"
            variant="standard"
            rounded="R"
            leftIcon={<EllipsisHorizontalIcon aria-hidden="true"/>}
            text="Presets"
            menu={{
              title: 'Flash presets',
              items: [
                {
                  value: 'ack',
                  text: 'Single Ack (1× · 120ms)',
                  onSelect: () => {
                    setRepeats('1');
                    setDuration('120');
                    flash('success', {repeats: 1, duration: 120});
                  },
                },
                {
                  value: 'alert',
                  text: 'Red Alert (3× · 150ms)',
                  onSelect: () => {
                    setRepeats('3');
                    setDuration('150');
                    flash('error', {repeats: 3, duration: 150});
                  },
                },
              ],
            }}
          />
        }
        footerActions={
          <div className="nb-panel__bay-row">
            <Button
              size="S"
              variant="outlined"
              leftIcon={<ExclamationTriangleIcon aria-hidden="true"/>}
              text="Flash error"
              onClick={() => trigger('error')}
            />
            <Button
              size="S"
              variant="filled"
              rounded="R"
              leftIcon={<CheckCircleIcon aria-hidden="true"/>}
              text="Flash success"
              onClick={() => trigger('success')}
            />
          </div>
        }
      >
        <Panel surface="default" outline="200" title="Pulse Parameters">
          <Grid columns="auto-fit" minColumn="S" gap={5}>
            <SegmentedControl
              label="Repeats"
              value={repeats}
              onValueChange={setRepeats}
              options={[
                {value: '1', label: '1×'},
                {value: '2', label: '2×'},
                {value: '3', label: '3×'},
              ]}
            />
            <SegmentedControl
              label="Phase duration"
              value={duration}
              onValueChange={setDuration}
              options={[
                {value: '80', label: '80ms'},
                {value: '100', label: '100ms'},
                {value: '180', label: '180ms'},
              ]}
            />
          </Grid>
          <div className="nb-recipe-divider">
            <Switch
              label="Pair with LCARS Toast"
              description="Flash provides the ambient blink; Toast carries the readable message."
              checked={pairToast}
              onCheckedChange={setPairToast}
            />
          </div>
        </Panel>
      </Panel>
    </div>
  );
};
