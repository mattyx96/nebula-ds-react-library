import {useEffect, useState} from 'react';
import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  BellIcon,
  BookmarkIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  GlobeAltIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  PlusIcon,
  ShareIcon,
  ShieldCheckIcon,
  SignalIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button.tsx';
import {IconButton} from '../../components/button/IconButton.tsx';
import {Checkbox} from '../../components/checkbox/Checkbox.tsx';
import {Horizon, type HorizonMode} from '../../components/horizon/Horizon.tsx';
import {Input} from '../../components/input/Input.tsx';
import {
  Panel,
  PanelActionGroup,
  type PanelActionItem,
  type PanelTitlePlacement,
} from '../../components/panel/Panel.tsx';
import {RadioGroup} from '../../components/radioGroup/RadioGroup.tsx';
import {SegmentedControl} from '../../components/segmentedControl/SegmentedControl.tsx';
import {Slider} from '../../components/slider/Slider.tsx';
import {Switch} from '../../components/switch/Switch.tsx';
import {Text} from '../../components/typography/Typography.tsx';
import {useFlash} from '../../components/flash/flashContext.ts';
import {useToast} from '../../components/toast/toastContext.ts';
import {LcarsToastShowcase, ScoopedDialogShowcase} from './ScoopedOverlays.tsx';

const LEFT_DECKS = [
  {
    id: 'telemetry',
    label: 'Telemetry',
    icon: <SignalIcon/>,
    summary: 'Real-time orbital vectors, hull integrity, and power bus metrics.',
  },
  {
    id: 'propulsion',
    label: 'Propulsion',
    icon: <CpuChipIcon/>,
    summary: 'Impulse & warp plasma manifold distribution and burn scheduling.',
  },
  {
    id: 'navigation',
    label: 'Navigation',
    icon: <GlobeAltIcon/>,
    summary: 'Sector waypoints, orbital inclinations, and docking approach corridors.',
  },
  {
    id: 'settings',
    label: 'Config',
    icon: <Cog6ToothIcon/>,
    summary: 'Console preferences, alert thresholds, and telemetry relays.',
  },
];

export const ComponentLabPage = () => {
  const {flash} = useFlash();
  const toast = useToast();

  const [narrowPreview, setNarrowPreview] = useState(false);
  const [showTitle, setShowTitle] = useState(true);
  const [titlePlacement, setTitlePlacement] = useState<PanelTitlePlacement>('outside');
  const [leftSideCount, setLeftSideCount] = useState<0 | 2 | 4>(4);
  const [rightSideCount, setRightSideCount] = useState<0 | 2 | 3>(3);
  const [showHeaderBay, setShowHeaderBay] = useState(true);
  const [showFooterBay, setShowFooterBay] = useState(true);
  const [customRadius, setCustomRadius] = useState<number | null>(null);
  const [bayOutset, setBayOutset] = useState<number>(0);
  const [collapseSideActions, setCollapseSideActions] = useState<boolean>(true);
  const [themeAutoRadius, setThemeAutoRadius] = useState<number>(14);
  const [activeDeckId, setActiveDeckId] = useState('telemetry');

  // Tactile hardware controls state
  const [rockerShields, setRockerShields] = useState(true);
  const [rockerTelemetry, setRockerTelemetry] = useState(false);
  const [driveMode, setDriveMode] = useState('warp');
  const [thrusterPower, setThrusterPower] = useState(75);
  const [commandVal, setCommandVal] = useState('SECTOR 001 // SOL');
  const [searchVal, setSearchVal] = useState('');
  const [labCheckPrimary, setLabCheckPrimary] = useState<boolean | 'indeterminate'>(true);
  const [labCheckMixed, setLabCheckMixed] = useState<boolean | 'indeterminate'>('indeterminate');
  const [labRadioChannel, setLabRadioChannel] = useState<string | null>('impulse');

  // Horizon showcase state
  const [horizonMode, setHorizonMode] = useState<HorizonMode>('orbital');
  const [curvature, setCurvature] = useState(46);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const sync = () => {
      const raw = parseFloat(
        window.getComputedStyle(document.documentElement).getPropertyValue('--nb-scoop-base-r')
      );
      setThemeAutoRadius(Number.isFinite(raw) ? raw : 14);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-nb-style', 'data-nb-theme'],
    });
    return () => mo.disconnect();
  }, []);

  const activeDeck = LEFT_DECKS.find((d) => d.id === activeDeckId) ?? LEFT_DECKS[0];

  const headerItems: PanelActionItem[] = [
    {
      id: 'alerts',
      label: 'Alerts',
      icon: <BellIcon/>,
      iconOnly: true,
      variant: 'standard',
      onClick: () => toast.info({title: 'Channel clear', description: 'No active alerts.'}),
    },
    {
      id: 'share',
      label: 'Share log',
      icon: <ShareIcon/>,
      variant: 'standard',
      onClick: () => toast.info({title: 'Link copied'}),
    },
    {
      id: 'export',
      label: 'Export',
      icon: <ArrowDownTrayIcon/>,
      variant: 'outlined',
      rounded: 'R',
      onClick: () => toast.success({title: 'Telemetry exported'}),
    },
  ];

  const leftSideItems: PanelActionItem[] = LEFT_DECKS.slice(0, leftSideCount).map((deck) => ({
    id: deck.id,
    label: deck.label,
    icon: deck.icon,
    iconOnly: true,
    variant: deck.id === activeDeckId ? 'filled' : 'standard',
    rounded: 'L',
    onClick: () => setActiveDeckId(deck.id),
  }));

  const allRightSideItems: PanelActionItem[] = [
    {
      id: 'bookmark',
      label: 'Bookmark deck',
      icon: <BookmarkIcon/>,
      iconOnly: true,
      variant: 'standard',
      rounded: 'R',
      onClick: () => toast.info({title: 'Bookmarked', description: activeDeck.label}),
    },
    {
      id: 'shields',
      label: 'Shield check',
      icon: <ShieldCheckIcon/>,
      iconOnly: true,
      variant: 'standard',
      rounded: 'R',
      onClick: () => toast.success({title: 'Shields nominal'}),
    },
    {
      id: 'boost',
      label: 'Quick boost',
      icon: <SparklesIcon/>,
      iconOnly: true,
      variant: 'outlined',
      rounded: 'R',
      onClick: () => {
        flash('success');
        toast.success({title: 'Auxiliary boost engaged'});
      },
    },
  ];
  const rightSideItems = allRightSideItems.slice(0, rightSideCount);

  const footerItems: PanelActionItem[] = [
    {
      id: 'discard',
      label: 'Discard draft',
      icon: <TrashIcon/>,
      variant: 'standard',
      onClick: () => {
        flash('error');
        toast.error({title: 'Draft discarded'});
      },
    },
    {
      id: 'reset',
      label: 'Reset',
      variant: 'standard',
      onClick: () => {
        setActiveDeckId('telemetry');
        toast.info({title: 'Deck reset'});
      },
    },
    {
      id: 'commit',
      label: 'Commit',
      icon: <ArrowRightIcon/>,
      variant: 'filled',
      rounded: 'R',
      onClick: () => {
        flash('success');
        toast.success({
          title: `${activeDeck.label} synced`,
          description: `Left: ${leftSideCount}, Right: ${rightSideCount} lateral actions.`,
        });
      },
    },
  ];

  return (
    <div className="nb-lab">
      <div className="nb-demo-page-header">
        <Text component="span" variant="caption" className="nb-lab__eyebrow">
          NEBULA 2.0 · SHIPPED LIBRARY COMPONENTS
        </Text>
        <Text component="h1" variant="header1">
          Sculpted Hulls &amp; Tactile Hardware
        </Text>
        <Text component="p" variant="body1" className="nb-demo-page-header__sub">
          Every component below is now exported directly from <code>nebula-ds-react-library</code>{' '}
          with <strong>Apollo Ceramic</strong> as the default style preset — including unified{' '}
          <code>Panel</code>, <code>Dialog</code>, <code>Toast</code>, <code>Switch</code>,{' '}
          <code>SegmentedControl</code>, <code>Slider</code>, stacked <code>Input</code>, and{' '}
          <code>Horizon</code>.
        </Text>
      </div>

      {/* 01 · UNIFIED PANEL */}
      <section className="nb-lab__section">
        <div className="nb-lab__section-head">
          <div>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              01 · UNIFIED PAGE SHELL &amp; CARD PRIMITIVE
            </Text>
            <Text component="h2" variant="header2">
              Unified Panel — Left &amp; Right Flank Actions + Mobile Overflow
            </Text>
            <Text component="p" variant="body2" className="nb-demo-page-header__sub">
              Replaces <code>FramePanel</code> and <code>FrameConnector</code> with one continuous
              SVG hull: dock actions independently on either or both flanks, keep consistent corners
              everywhere, and collapse crowded bays automatically into a three-dots menu.
            </Text>
          </div>
        </div>

        <div className="nb-lab__toolbar">
          <div className="nb-lab__control-group">
            <Text component="span" variant="body4" className="nb-lab__control-label">
              Title:
            </Text>
            <Button
              size="S"
              variant={showTitle && titlePlacement === 'outside' ? 'filled' : 'standard'}
              rounded="L"
              text="Outside (Default)"
              onClick={() => {
                setShowTitle(true);
                setTitlePlacement('outside');
              }}
            />
            <Button
              size="S"
              variant={showTitle && titlePlacement === 'inside' ? 'outlined' : 'standard'}
              rounded="Default"
              text="Inside"
              onClick={() => {
                setShowTitle(true);
                setTitlePlacement('inside');
              }}
            />
            <Button
              size="S"
              variant={!showTitle ? 'outlined' : 'standard'}
              rounded="R"
              text="None"
              onClick={() => setShowTitle(false)}
            />
          </div>

          <div className="nb-lab__control-group">
            <Text component="span" variant="body4" className="nb-lab__control-label">
              Left flank:
            </Text>
            {([0, 2, 4] as const).map((count, index, arr) => (
              <Button
                key={`left-${count}`}
                size="S"
                variant={leftSideCount === count ? 'outlined' : 'standard'}
                rounded={index === 0 ? 'L' : index === arr.length - 1 ? 'R' : 'Default'}
                text={count === 0 ? 'None' : String(count)}
                onClick={() => setLeftSideCount(count)}
              />
            ))}
          </div>

          <div className="nb-lab__control-group">
            <Text component="span" variant="body4" className="nb-lab__control-label">
              Right flank:
            </Text>
            {([0, 2, 3] as const).map((count, index, arr) => (
              <Button
                key={`right-${count}`}
                size="S"
                variant={rightSideCount === count ? 'outlined' : 'standard'}
                rounded={index === 0 ? 'L' : index === arr.length - 1 ? 'R' : 'Default'}
                text={count === 0 ? 'None' : String(count)}
                onClick={() => setRightSideCount(count)}
              />
            ))}
          </div>

          <div className="nb-lab__control-group">
            <Button
              size="S"
              variant={showHeaderBay ? 'outlined' : 'standard'}
              rounded="Default"
              text={showHeaderBay ? 'Header: ON' : 'Header: OFF'}
              onClick={() => setShowHeaderBay((v) => !v)}
            />
            <Button
              size="S"
              variant={showFooterBay ? 'outlined' : 'standard'}
              rounded="Default"
              text={showFooterBay ? 'Footer: ON' : 'Footer: OFF'}
              onClick={() => setShowFooterBay((v) => !v)}
            />
            <Button
              size="S"
              variant={narrowPreview ? 'filled' : 'outlined'}
              rounded="Default"
              text={narrowPreview ? 'Width: Mobile (390px)' : 'Width: Full'}
              onClick={() => setNarrowPreview((v) => !v)}
            />
            <Button
              size="S"
              variant={collapseSideActions ? 'filled' : 'outlined'}
              rounded="R"
              text={collapseSideActions ? 'Side <sm: In header' : 'Side <sm: Keep flanks'}
              onClick={() => setCollapseSideActions((v) => !v)}
            />
          </div>

          <div className="nb-lab__control-group">
            <Text component="span" variant="body4" className="nb-lab__control-label">
              Bay outset:
            </Text>
            {([0, 4, 8, 12] as const).map((outsetVal) => (
              <Button
                key={outsetVal}
                size="S"
                variant={bayOutset === outsetVal ? 'filled' : 'outlined'}
                text={`${outsetVal}px`}
                onClick={() => setBayOutset(outsetVal)}
              />
            ))}
          </div>

          <div className="nb-lab__control-group">
            <label className="nb-lab__radius-slider">
              <Text component="span" variant="body4" className="nb-lab__control-label">
                Hull radius:{' '}
                {customRadius === null ? `Auto (${themeAutoRadius}px)` : `${customRadius}px`}
              </Text>
              <input
                type="range"
                min={0}
                max={24}
                step={1}
                value={customRadius ?? themeAutoRadius}
                aria-label="Hull corner radius"
                onChange={(e) => setCustomRadius(Number(e.target.value))}
              />
            </label>
            {customRadius !== null && (
              <Button
                size="S"
                variant="text"
                text="Auto"
                onClick={() => setCustomRadius(null)}
              />
            )}
          </div>
        </div>

        <div className={`nb-lab-scoop-stage ${narrowPreview ? 'nb-lab-scoop-stage--narrow' : ''}`}>
          <Panel
            scooped
            title={showTitle ? 'Nebula Command' : undefined}
            titlePlacement={titlePlacement}
            cornerRadius={customRadius ?? undefined}
            bayOutset={bayOutset}
            collapseSideActions={collapseSideActions}
            headerActions={
              showHeaderBay ? (
                <PanelActionGroup
                  items={headerItems}
                  orientation="horizontal"
                  compactMax={1}
                  overflowLabel="More header actions"
                  overflowTitle="Header actions"
                />
              ) : undefined
            }
            leftSideActions={
              leftSideCount > 0 ? (
                <PanelActionGroup
                  items={leftSideItems}
                  orientation="vertical"
                  compactMax={2}
                  overflowLabel="More navigation decks"
                  overflowTitle="Decks"
                />
              ) : undefined
            }
            rightSideActions={
              rightSideCount > 0 ? (
                <PanelActionGroup
                  items={rightSideItems}
                  orientation="vertical"
                  compactMax={2}
                  overflowLabel="More utility actions"
                  overflowTitle="Utilities"
                />
              ) : undefined
            }
            footerActions={
              showFooterBay ? (
                <PanelActionGroup
                  items={footerItems}
                  orientation="horizontal"
                  compactMax={1}
                  overflowLabel="More footer actions"
                  overflowTitle="Actions"
                />
              ) : undefined
            }
          >
            <div className="nb-lab-deck-box">
              <Text component="span" variant="caption" className="nb-lab__eyebrow">
                ACTIVE DECK · {activeDeck.label.toUpperCase()}
              </Text>
              <Text component="h3" variant="header4">
                {activeDeck.label} Module
              </Text>
              <Text component="p" variant="body2">
                {activeDeck.summary} Both flanks carve independent concave coves into the same
                consistent-corner SVG hull while horizontal action bays follow LCARS pill and
                half-pill stacking.
              </Text>
            </div>
          </Panel>
        </div>

        <div className="nb-lab__grid-2">
          <Panel
            title="Quick Eject Bay"
            cornerRadius={customRadius ?? undefined}
            headerActions={
              <div className="nb-panel__bay-row">
                <IconButton
                  size="S"
                  variant="outlined"
                  rounded="Default"
                  icon={<BookmarkIcon/>}
                  aria-label="Bookmark"
                  onClick={() => toast.info({title: 'Bookmarked'})}
                />
                <IconButton
                  size="S"
                  variant="filled"
                  rounded="R"
                  icon={<PlusIcon/>}
                  aria-label="Quick add"
                  onClick={() => toast.success({title: 'Module added'})}
                />
              </div>
            }
          >
            <Text component="p" variant="body3">
              Default outside scooped title on the same row as the top-right IconButtons, with clean
              uniform corners all around.
            </Text>
          </Panel>

          <Panel
            title="Right-Flank Tool Card"
            cornerRadius={customRadius ?? undefined}
            accentBorder
            rightSideActions={
              <div className="nb-panel__side-stack">
                <IconButton
                  size="S"
                  variant="filled"
                  rounded="R"
                  icon={<PaperAirplaneIcon/>}
                  aria-label="Transmit"
                  onClick={() => {
                    flash('success');
                    toast.success({title: 'Transmission sent'});
                  }}
                />
                <IconButton
                  size="S"
                  variant="standard"
                  rounded="R"
                  icon={<TrashIcon/>}
                  aria-label="Discard"
                  onClick={() => {
                    flash('error');
                    toast.error({title: 'Draft discarded'});
                  }}
                />
              </div>
            }
          >
            <Text component="p" variant="body3">
              Actions docked directly into the right flank cove without needing an{' '}
              <code>inverse</code> prop — title stays naturally at top-left while thumb actions sit
              on the right edge.
            </Text>
          </Panel>
        </div>
      </section>

      {/* 02 · SCULPTED OVERLAYS */}
      <section className="nb-lab__section">
        <div className="nb-lab__section-head">
          <div>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              02 · UPGRADED DIALOG &amp; TOAST
            </Text>
            <Text component="h2" variant="header2">
              Scooped Dialog &amp; LCARS Elbow Toast
            </Text>
            <Text component="p" variant="body2" className="nb-demo-page-header__sub">
              Shipped <code>Dialog</code> (frosted center-luminous backdrop + sculpted hull) and{' '}
              <code>Toast</code> (slim 8px concentric LCARS elbow framing a flat ceramic card).
            </Text>
          </div>
        </div>

        <div className="nb-lab__grid-2">
          <ScoopedDialogShowcase/>
          <LcarsToastShowcase/>
        </div>
      </section>

      {/* 03 · TACTILE HARDWARE CONTROLS */}
      <section className="nb-lab__section">
        <div className="nb-lab__section-head">
          <div>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              03 · NEW HARDWARE CONTROLS &amp; STACKED INPUT
            </Text>
            <Text component="h2" variant="header2">
              Switch, SegmentedControl, Slider &amp; Stacked Input
            </Text>
            <Text component="p" variant="body2" className="nb-demo-page-header__sub">
              Braun-inspired tactile detents paired with LCARS two-segment stacked{' '}
              <code>Input</code> using real Nebula <code>Button rounded=&quot;R&quot;</code>{' '}
              end-caps.
            </Text>
          </div>
        </div>

        <div className="nb-lab__grid-2">
          <Panel
            scooped
            title="Switch & SegmentedControl"
          >
            <Switch
              label="Deflector Array"
              description="Primary hull field"
              checked={rockerShields}
              onCheckedChange={setRockerShields}
            />
            <Switch
              label="Subspace Relay"
              description="Continuous telemetry ping"
              checked={rockerTelemetry}
              onCheckedChange={setRockerTelemetry}
            />
            <SegmentedControl
              label="Propulsion Mode"
              value={driveMode}
              onValueChange={setDriveMode}
              options={[
                {value: 'dock', label: 'Dock'},
                {value: 'impulse', label: 'Impulse'},
                {value: 'warp', label: 'Warp'},
                {value: 'orbit', label: 'Orbit'},
              ]}
            />
            <div className="nb-recipe-divider">
              <div className="nb-recipe-fields">
                <Checkbox
                  label="Deflector interlock active"
                  checked={labCheckPrimary}
                  onCheckedChange={setLabCheckPrimary}
                />
                <Checkbox
                  label="Auxiliary relays (tri-state)"
                  checked={labCheckMixed}
                  onCheckedChange={setLabCheckMixed}
                />
                <RadioGroup
                  label="Drive channel"
                  orientation="horizontal"
                  items={[
                    {value: 'dock', label: 'Dock'},
                    {value: 'impulse', label: 'Impulse'},
                    {value: 'warp', label: 'Warp'},
                  ]}
                  value={labRadioChannel}
                  onValueChange={setLabRadioChannel}
                />
              </div>
            </div>
          </Panel>

          <Panel
            scooped
            title="Slider & Stacked Input"
          >
            <Slider
              label="Thruster Output"
              value={thrusterPower}
              stops={[0, 25, 50, 75, 100]}
              onValueChange={setThrusterPower}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                flash('success');
                toast.success({
                  title: 'Command dispatched',
                  description: commandVal || 'Empty transmission',
                });
              }}
            >
              <Input
                label="Command Transceiver"
                value={commandVal}
                onChange={(e) => setCommandVal(e.target.value)}
                clearable
                onClear={() => setCommandVal('')}
                action={
                  <Button
                    type="submit"
                    size="M"
                    variant="filled"
                    rounded="R"
                    leftIcon={<PaperAirplaneIcon/>}
                    text="Send"
                  />
                }
              />
            </form>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.info({title: `Searching: ${searchVal || 'all sectors'}`});
              }}
            >
              <Input
                label="Star Chart Lookup"
                placeholder="Search systems, vessels…"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                clearable
                onClear={() => setSearchVal('')}
                action={
                  <Button
                    type="submit"
                    size="M"
                    variant="outlined"
                    rounded="R"
                    leftIcon={<MagnifyingGlassIcon/>}
                    text="Find"
                  />
                }
              />
            </form>
          </Panel>
        </div>
      </section>

      {/* 04 · KINETIC ORBITAL HORIZON */}
      <section className="nb-lab__section">
        <div className="nb-lab__section-head">
          <div>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              04 · UPGRADED HORIZON
            </Text>
            <Text component="h2" variant="header2">
              Kinetic Orbital Horizon
            </Text>
            <Text component="p" variant="body2" className="nb-demo-page-header__sub">
              Shipped <code>Horizon</code> with <code>orbital</code>, <code>solar</code>,{' '}
              <code>telemetry</code>, and <code>classic</code> modes driven purely by active tokens.
            </Text>
          </div>
        </div>

        <div className="nb-lab-horizon">
          <div className="nb-lab-horizon__controls">
            <div className="nb-demo-menu__row">
              {(
                [
                  {id: 'orbital', label: 'Orbital Arc'},
                  {id: 'solar', label: 'Solar Chromatic'},
                  {id: 'telemetry', label: 'Telemetry Wave'},
                ] as const
              ).map((item, index, arr) => (
                <Button
                  key={item.id}
                  size="S"
                  variant={horizonMode === item.id ? 'filled' : 'standard'}
                  rounded={index === 0 ? 'L' : index === arr.length - 1 ? 'R' : 'Default'}
                  text={item.label}
                  onClick={() => setHorizonMode(item.id)}
                />
              ))}
            </div>

            {horizonMode === 'orbital' && (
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

            {horizonMode === 'telemetry' && (
              <Button
                size="S"
                variant="outlined"
                rounded="R"
                text={scanning ? 'Pause scan' : 'Resume scan'}
                onClick={() => setScanning((v) => !v)}
              />
            )}
          </div>

          <div className="nb-lab-horizon__viewport">
            <Horizon
              mode={horizonMode}
              curvature={curvature}
              scanning={scanning}
              numLines={14}
              lineThickness={11}
              height={210}
              aria-hidden="true"
            />
            <div className="nb-lab-horizon__overlay">
              <Text component="span" variant="caption">
                HORIZON // MODE: {horizonMode.toUpperCase()}
              </Text>
              <Text component="span" variant="body4">
                1970s orbital bands rendered purely with active Nebula tokens
              </Text>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
