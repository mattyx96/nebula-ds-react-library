import {useEffect, useState} from 'react';
import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  BellIcon,
  BookmarkIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  EllipsisHorizontalIcon,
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
import {Grid} from '../../components/grid/Grid.tsx';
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
import {Tooltip} from '../../components/tooltip/Tooltip.tsx';
import {Text} from '../../components/typography/Typography.tsx';
import {useFlash} from '../../components/flash/flashContext.ts';
import {useSound} from '../../components/themeProvider/themeContext.ts';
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
  const sound = useSound();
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
  const [hierarchyScooped, setHierarchyScooped] = useState(true);
  const [showInnerOptions, setShowInnerOptions] = useState(true);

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
            surface="elevated"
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

        <Grid columns="auto-fit" minColumn="M" gap={6} align="start">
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
        </Grid>
      </section>

      {/* 01B · PANEL SURFACE HIERARCHY & NESTING STANDARD */}
      <section className="nb-lab__section">
        <div className="nb-lab__section-head">
          <div>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              01B · PANEL SURFACE HIERARCHY &amp; NESTING
            </Text>
            <Text component="h2" variant="header2">
              3-Tier Surface Ladder (Decoupled from Scooped Geometry)
            </Text>
            <Text component="p" variant="body2" className="nb-demo-page-header__sub">
              <code>surface</code> is the single hierarchy prop — <code>elevated</code>,{' '}
              <code>default</code> (no prop needed), and <code>subtle</code> automatically drive
              background, outline, title scale, concentric roundness, action closeness, and button
              size. <code>scooped</code> only controls geometry.
            </Text>
          </div>
          <div className="nb-demo-row">
            <Switch
              label="Scooped hull geometry"
              checked={hierarchyScooped}
              onCheckedChange={setHierarchyScooped}
            />
            <Switch
              label="Inner panel options (⋯)"
              checked={showInnerOptions}
              onCheckedChange={setShowInnerOptions}
            />
          </div>
        </div>

        <Panel
          surface="elevated"
          title="Level 0 · Outer Shell"
          scooped={hierarchyScooped}
          headerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'lvl0-ping',
                  label: 'Ping',
                  icon: <SparklesIcon/>,
                  onClick: () => toast.info({title: 'Level 0 · elevated / outline 500'}),
                },
              ]}
            />
          }
        >
          <Text component="p" variant="body3">
            <strong>Depth 0 (default):</strong> <code>surface=&quot;elevated&quot;</code> (
            <code>--nb-paper-background-primary</code>) + <code>outline=&quot;500&quot;</code>.
            Lifts cleanly off the page canvas.
          </Text>

          <Grid columns="auto-fit" minColumn="M" gap={4} align="start">
            <Panel
              title="Level 1 · Scooped Inner"
              scooped={hierarchyScooped}
              headerActions={
                showInnerOptions ? (
                  <IconButton
                    size="S"
                    variant="standard"
                    rounded="R"
                    icon={<EllipsisHorizontalIcon aria-hidden="true"/>}
                    aria-label="Level 1 options"
                    menu={{
                      align: 'end',
                      title: 'Level 1 options',
                      ariaLabel: 'Level 1 options',
                      items: [
                        {value: 'inspect', text: 'Inspect module', onSelect: () => toast.info({title: 'Inspecting Level 1'})},
                        {value: 'reset', text: 'Reset defaults', onSelect: () => toast.info({title: 'Level 1 reset'})},
                      ],
                    }}
                  />
                ) : undefined
              }
            >
              <Text component="p" variant="body3">
                <strong>Depth 1 (auto):</strong> <code>surface=&quot;default&quot;</code> (
                <code>--nb-background-primary</code>) + <code>outline=&quot;200&quot;</code>. No
                surface prop needed.
              </Text>

              <Panel
                scooped={hierarchyScooped}
                title="Level 2 · Recessed Well"
                headerActions={
                  showInnerOptions ? (
                    <IconButton
                      size="S"
                      variant="standard"
                      rounded="R"
                      icon={<EllipsisHorizontalIcon aria-hidden="true"/>}
                      aria-label="Level 2 options"
                      menu={{
                        align: 'end',
                        title: 'Level 2 options',
                        ariaLabel: 'Level 2 options',
                        items: [
                          {value: 'copy', text: 'Copy telemetry', onSelect: () => toast.info({title: 'Telemetry copied'})},
                          {value: 'mute', text: 'Mute well', onSelect: () => toast.info({title: 'Well muted'})},
                        ],
                      }}
                    />
                  ) : undefined
                }
              >
                <Text component="p" variant="body3">
                  <strong>Depth 2+ (auto):</strong> <code>surface=&quot;subtle&quot;</code> (
                  <code>--nb-background-secondary-default</code>) +{' '}
                  <code>outline=&quot;200&quot;</code>.
                </Text>
              </Panel>
            </Panel>

            <Panel scooped={false} title="Level 1 · Flat Inner (scooped={false})">
              <Text component="p" variant="body3">
                <strong>Same Depth 1 surface:</strong> <code>surface=&quot;default&quot;</code> +{' '}
                <code>outline=&quot;200&quot;</code>. Exact same background and border as the
                scooped sibling on the left.
              </Text>

              <Panel flat>
                <Text component="span" variant="caption" className="nb-lab__eyebrow">
                  LEVEL 2 · FLAT SUB-WELL (flat)
                </Text>
                <Text component="p" variant="body3">
                  <strong>Depth 2+ (auto):</strong> <code>surface=&quot;subtle&quot;</code> +{' '}
                  <code>outline=&quot;200&quot;</code> for passive readouts or secondary callouts.
                </Text>
              </Panel>
            </Panel>
          </Grid>
        </Panel>

        <Grid columns="auto-fit" minColumn="S" gap={4} align="stretch">
          <Panel surface="elevated" scooped={hierarchyScooped} title='surface="elevated"'>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              LEVEL 0 · OUTER SHELLS
            </Text>
            <Text component="p" variant="body3">
              <code>--nb-paper-background-primary</code> · <code>outline=&quot;500&quot;</code> ·{' '}
              <code>size=&quot;L&quot;</code> · <code>header4</code> · <code>M</code> actions.
            </Text>
          </Panel>

          <Panel scooped={hierarchyScooped} title='surface="default" (default)'>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              LEVEL 1 · INNER MODULES (NO PROP NEEDED)
            </Text>
            <Text component="p" variant="body3">
              <code>--nb-background-primary</code> · <code>outline=&quot;200&quot;</code> ·{' '}
              <code>size=&quot;M&quot;</code> · <code>header5</code> · <code>S</code> actions.
            </Text>
          </Panel>

          <Panel surface="subtle" scooped={hierarchyScooped} title='surface="subtle"'>
            <Text component="span" variant="caption" className="nb-lab__eyebrow">
              LEVEL 2+ · RECESSED WELLS
            </Text>
            <Text component="p" variant="body3">
              <code>--nb-background-secondary-default</code> · <code>outline=&quot;200&quot;</code>{' '}
              · <code>size=&quot;S&quot;</code> · <code>header6</code> · <code>S</code> actions.
            </Text>
          </Panel>
        </Grid>

        <Grid columns="auto-fit" minColumn="S" gap={4} align="start">
          <Panel
            surface="elevated"
            scooped={hierarchyScooped}
            title='surface="elevated"'
            headerActions={
              <PanelActionGroup
                items={[
                  {
                    id: 'size-l-sync',
                    label: 'Sync',
                    variant: 'outlined',
                    onClick: () => toast.info({title: 'elevated · L · M buttons · dockGap 12px'}),
                  },
                  {
                    id: 'size-l-spark',
                    label: 'Boost',
                    icon: <SparklesIcon/>,
                    iconOnly: true,
                    variant: 'filled',
                    onClick: () => toast.info({title: 'elevated · 100% radius'}),
                  },
                ]}
              />
            }
          >
            <Text component="p" variant="body3">
              <strong>Auto preset:</strong> <code>M</code> action buttons, <code>dockGap=12</code>,{' '}
              <code>100%</code> scoop radius, <code>header4</code> title.
            </Text>
          </Panel>

          <Panel
            scooped={hierarchyScooped}
            title="default (no prop)"
            headerActions={
              <PanelActionGroup
                items={[
                  {
                    id: 'size-m-sync',
                    label: 'Sync',
                    variant: 'outlined',
                    onClick: () => toast.info({title: 'default · M · S buttons · dockGap 8px'}),
                  },
                  {
                    id: 'size-m-spark',
                    label: 'Boost',
                    icon: <SparklesIcon/>,
                    iconOnly: true,
                    variant: 'filled',
                    onClick: () => toast.info({title: 'default · 72% radius'}),
                  },
                ]}
              />
            }
          >
            <Text component="p" variant="body3">
              <strong>Auto preset:</strong> <code>S</code> action buttons, <code>dockGap=8</code>,{' '}
              <code>72%</code> concentric radius, <code>header5</code> title.
            </Text>
          </Panel>

          <Panel
            surface="subtle"
            scooped={hierarchyScooped}
            title='surface="subtle"'
            headerActions={
              <PanelActionGroup
                items={[
                  {
                    id: 'size-s-sync',
                    label: 'Sync',
                    variant: 'outlined',
                    onClick: () => toast.info({title: 'subtle · S · S buttons · dockGap 6px'}),
                  },
                  {
                    id: 'size-s-spark',
                    label: 'Boost',
                    icon: <SparklesIcon/>,
                    iconOnly: true,
                    variant: 'filled',
                    onClick: () => toast.info({title: 'subtle · 55% radius'}),
                  },
                ]}
              />
            }
          >
            <Text component="p" variant="body3">
              <strong>Auto preset:</strong> <code>S</code> action buttons, <code>dockGap=6</code>,{' '}
              <code>55%</code> concentric radius, <code>header6</code> title.
            </Text>
          </Panel>
        </Grid>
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

        <Grid columns="auto-fit" minColumn="M" gap={6} align="start">
          <ScoopedDialogShowcase/>
          <LcarsToastShowcase/>
        </Grid>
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

        <Grid columns="auto-fit" minColumn="M" gap={6} align="start">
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
        </Grid>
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
                Clean-room orbital bands rendered purely with active Nebula tokens
              </Text>
            </div>
          </div>
        </div>
      </section>

      <section className="nb-lab-section">
        <Panel
          surface="elevated"
          title="Tooltips & Tactile Audio"
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'toggle-audio',
                  label: sound.enabled ? 'Audio: On' : 'Audio: Off',
                  variant: sound.enabled ? 'filled' : 'standard',
                  onClick: () => sound.setEnabled(!sound.enabled),
                },
              ]}
            />
          }
        >
          <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)'}}>
            <Text component="p" variant="body3">
              Hover or focus any button below to inspect its clean-room `Tooltip`.
              Toggle opt-in hardware audio to audition tactile cues across every
              Button, Switch, SegmentedControl, Slider, and overlay in the Lab.
            </Text>

            <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nb-4)'}}>
              <Button
                variant="filled"
                rounded="L"
                tooltip="Primary interaction — safety orange reserved for key actions"
                text="Primary Action"
              />
              <Button
                variant="standard"
                tooltip="Secondary clean-room detent cue"
                text="Secondary"
              />
              <Button
                variant="standard"
                disabled
                tooltip="Disabled triggers remain hoverable for guidance"
                text="Disabled"
              />
              <IconButton
                variant="standard"
                icon={<Cog6ToothIcon aria-hidden="true" />}
                tooltip="Explicit tooltip prop"
              />
              <IconButton
                variant="outlined"
                rounded="R"
                icon={<BellIcon aria-hidden="true" />}
                aria-label="Fallback tooltip from aria-label"
              />
              <Tooltip content="Standalone Tooltip wrapping any element" placement="top">
                <Text component="span" variant="caption">
                  [HOVER_TARGET]
                </Text>
              </Tooltip>
            </div>

            <SegmentedControl
              label="Sound Theme"
              options={[
                {value: 'nasapunk', label: 'NASA-Punk'},
                {value: 'lcars', label: 'LCARS'},
                {value: 'orbital', label: 'Orbital'},
                {value: 'terminal', label: 'Terminal'},
              ]}
              value={sound.theme}
              onValueChange={(next) => {
                sound.setTheme(next as typeof sound.theme);
                sound.playImmediate('clickPrimary', sound.volume, next as typeof sound.theme);
              }}
            />

            <Slider
              label="Hardware Audio Gain"
              value={Math.round(sound.volume * 100)}
              min={0}
              max={100}
              stops={[0, 25, 50, 75, 100]}
              onValueChange={(pct) => sound.setVolume(pct / 100)}
            />

            <div style={{display: 'flex', flexWrap: 'wrap', gap: 'var(--nb-3)'}}>
              {(
                ['click', 'clickPrimary', 'switchOn', 'switchOff', 'open', 'success', 'warning', 'error'] as const
              ).map((cue) => (
                <Button
                  key={cue}
                  variant="standard"
                  size="S"
                  text={cue}
                  tooltip={`Preview "${cue}" cue`}
                  onClick={() => sound.playImmediate(cue, sound.volume, sound.theme)}
                />
              ))}
            </div>
          </div>
        </Panel>
      </section>
    </div>
  );
};
