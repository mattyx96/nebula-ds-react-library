import {useState} from 'react';
import {Horizon, type HorizonMode} from '../components/horizon/Horizon.tsx';
import {Button} from '../components/button/Button.tsx';
import {Text} from '../components/typography/Typography.tsx';

const MODES: Array<{id: HorizonMode; label: string}> = [
  {id: 'orbital', label: 'Orbital Arc'},
  {id: 'solar', label: 'Solar Chromatic'},
  {id: 'telemetry', label: 'Telemetry Wave'},
  {id: 'classic', label: 'Classic Stripes'},
];

export const HorizonPage = () => {
  const [mode, setMode] = useState<HorizonMode>('orbital');
  const [curvature, setCurvature] = useState(46);
  const [inverse, setInverse] = useState(false);

  return (
    <div className="nb-demo-horizon">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Horizon
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Decorative receding horizon band with four modes: planetary <code>orbital</code> arc
          (default), warm 1970s <code>solar</code> decay, animated <code>telemetry</code> scan, and
          original <code>classic</code> stripes.
        </Text>
      </div>

      <div className="nb-demo-menu__row">
        {MODES.map((item, idx) => (
          <Button
            key={item.id}
            size="S"
            variant={mode === item.id ? 'filled' : 'standard'}
            rounded={idx === 0 ? 'L' : idx === MODES.length - 1 ? 'R' : 'Default'}
            text={item.label}
            onClick={() => setMode(item.id)}
          />
        ))}
        <Button
          size="S"
          variant="outlined"
          rounded="R"
          text={inverse ? 'Direction: Bottom-up' : 'Direction: Top-down'}
          onClick={() => setInverse((prev) => !prev)}
        />
      </div>

      {mode === 'orbital' && (
        <label className="nb-lab-horizon__slider">
          <Text component="span" variant="body4">
            Orbital Pitch ({curvature}°)
          </Text>
          <input
            type="range"
            min={-55}
            max={65}
            value={curvature}
            onChange={(e) => setCurvature(Number(e.target.value))}
          />
        </label>
      )}

      <div className="nb-demo-horizon__stage">
        <Horizon
          mode={mode}
          curvature={curvature}
          numLines={15}
          lineThickness={11}
          height={210}
          className="nb-demo-w-full"
          inverse={inverse}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
