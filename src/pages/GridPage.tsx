import {useState} from 'react';
import {
  ArrowRightIcon,
  Squares2X2Icon,
  ViewColumnsIcon,
} from '@heroicons/react/24/solid';
import {Grid, GridItem} from '../components/grid/Grid.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {Button} from '../components/button/Button.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {Slider} from '../components/slider/Slider.tsx';
import {SegmentedControl} from '../components/segmentedControl/SegmentedControl.tsx';
import {Switch} from '../components/switch/Switch.tsx';
import {Input} from '../components/input/Input.tsx';
import type {
  GridColumnsMode,
  GridMinColumn,
  GridSpace,
} from '../variants/grid';
import './grid-page.css';

const BREAKPOINT_TIERS = [
  {id: 'base', label: 'BASE <640', min: 0, max: 639},
  {id: 'sm', label: 'SM ≥640', min: 640, max: 767},
  {id: 'md', label: 'MD ≥768', min: 768, max: 1023},
  {id: 'lg', label: 'LG ≥1024', min: 1024, max: 1279},
  {id: 'xl', label: 'XL ≥1280', min: 1280, max: Infinity},
] as const;

const GAP_SCALE_PREVIEW: Array<{space: GridSpace; token: string; px: string}> = [
  {space: 2, token: '--nb-2', px: '6px'},
  {space: 4, token: '--nb-4', px: '12px'},
  {space: 5, token: '--nb-5', px: '16px'},
  {space: 6, token: '--nb-6', px: '24px'},
  {space: 7, token: '--nb-7', px: '32px'},
];

const SUBGRID_CARDS = [
  {
    code: 'NAV-01',
    title: 'Astrogation',
    body: 'Nominal stellar lock.',
    action: 'Inspect',
  },
  {
    code: 'ENG-04',
    title: 'Warp Field Harmonics & Plasma Conduit Regulator',
    body: 'Continuous telemetry stream monitoring intermix ratios, magnetic containment variance, and nacelle thermal drift across all four perimeter sectors.',
    action: 'Calibrate',
  },
  {
    code: 'DEF-09',
    title: 'Perimeter Shields',
    body: 'Forward and dorsal emitters balanced at 98.4% harmonic efficiency.',
    action: 'Engage',
  },
];

export const GridPage = () => {
  const [stageWidth, setStageWidth] = useState(1120);
  const [showGuides, setShowGuides] = useState(true);

  const [playgroundMode, setPlaygroundMode] = useState<GridColumnsMode>('auto-fit');
  const [minColumn, setMinColumn] = useState<GridMinColumn>('M');
  const [playgroundGap, setPlaygroundGap] = useState<GridSpace>('5');
  const [itemCount, setItemCount] = useState('4');

  const [subgridEnabled, setSubgridEnabled] = useState(true);
  const [fullHeightEnabled, setFullHeightEnabled] = useState(true);
  const [stageHeight, setStageHeight] = useState(460);

  const activeTier =
    BREAKPOINT_TIERS.find(
      (tier) => stageWidth >= tier.min && stageWidth <= tier.max
    )?.id ?? 'base';

  const count = Number(itemCount);
  const isFluidMode =
    playgroundMode === 'auto-fit' || playgroundMode === 'auto-fill';

  return (
    <div className="nb-grid-page">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Grid System
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Token-locked CSS Grid primitives (<code>Grid</code> + <code>GridItem</code>) built on
          Nebula&apos;s spacing scale (<code>--nb-0</code>…<code>--nb-10</code>), container-query
          breakpoints matching <code>useBreakpoint</code>, fluid <code>auto-fit</code> /{' '}
          <code>auto-fill</code> tracks, and progressive CSS Subgrid alignment.
        </Text>
      </div>

      {/* 1. Live Container-Query Breakpoint Lab */}
      <Panel
        scooped
        outline="500"
        title="Container-Query Breakpoint Lab"
        headerActions={
          <div className="nb-grid-page__bp-strip" aria-label="Active container breakpoint">
            {BREAKPOINT_TIERS.map((tier) => (
              <span
                key={tier.id}
                className={`nb-grid-page__badge ${
                  activeTier === tier.id ? 'nb-grid-page__badge--active' : ''
                }`}
              >
                <Text component="span" variant="caption">
                  {tier.label}
                </Text>
              </span>
            ))}
          </div>
        }
      >
        <div className="nb-grid-page__panel-stack">
          <Grid columns={{base: 1, md: 12}} gap={5} align="center">
            <GridItem colSpan={{base: 1, md: 9}}>
              <Slider
                label="Simulated Parent Container Width"
                value={stageWidth}
                min={320}
                max={1320}
                step={10}
                unit="px"
                stops={[360, 640, 768, 1024, 1280]}
                onValueChange={setStageWidth}
              />
            </GridItem>
            <GridItem colSpan={{base: 1, md: 3}}>
              <Switch
                label="Track guides"
                description="Show column rhythm"
                checked={showGuides}
                onCheckedChange={setShowGuides}
              />
            </GridItem>
          </Grid>

          <div
            className={`nb-grid-page__stage-frame ${
              showGuides ? 'nb-grid-page__guides' : ''
            }`}
            style={{maxInlineSize: `${stageWidth}px`}}
          >
            <div className="nb-grid-page__stage-header">
              <Text component="span" variant="caption">
                CONTAINER WIDTH · {stageWidth}PX · ACTIVE TIER: {activeTier.toUpperCase()}
              </Text>
              <Text component="span" variant="caption" className="nb-grid-page__meta">
                columns={'{{ base: 1, sm: 2, md: 4, lg: 12 }}'} · gap=5 (16px)
              </Text>
            </div>

            <Grid columns={{base: 1, sm: 2, md: 4, lg: 12}} gap={5}>
              <GridItem colSpan="full">
                <Panel surface="default" outline="200">
                  <Text component="span" variant="caption">
                    SPAN FULL · 1 / -1
                  </Text>
                  <Text component="h3" variant="header5">
                    Full-Width Telemetry Header
                  </Text>
                </Panel>
              </GridItem>

              <GridItem colSpan={{base: 1, sm: 2, md: 4, lg: 8}}>
                <Panel surface="default" outline="200">
                  <Text component="span" variant="caption">
                    PRIMARY DECK · base:1 · sm:2 · md:4 · lg:8
                  </Text>
                  <Text component="h3" variant="header5">
                    Main Operational Viewport
                  </Text>
                  <Text component="p" variant="body3">
                    Queries the enclosing <code>Panel</code> width instead of the browser viewport,
                    so nested consoles collapse predictably even inside split panes.
                  </Text>
                </Panel>
              </GridItem>

              <GridItem colSpan={{base: 1, sm: 2, md: 4, lg: 4}}>
                <Panel surface="elevated" outline="200">
                  <Text component="span" variant="caption">
                    INSPECTOR · base:1 · sm:2 · md:4 · lg:4
                  </Text>
                  <Text component="h3" variant="header5">
                    Subsystem Readout
                  </Text>
                  <Text component="p" variant="body3">
                    Automatically stacks below 1024px container width and docks beside the primary
                    deck above it.
                  </Text>
                </Panel>
              </GridItem>

              {['SECTOR A', 'SECTOR B', 'SECTOR C', 'SECTOR D'].map((sector) => (
                <GridItem key={sector} colSpan={{base: 1, sm: 1, md: 2, lg: 3}}>
                  <div className="nb-grid-page__tile">
                    <Text component="span" variant="caption">
                      {sector}
                    </Text>
                    <Text component="span" variant="body3" className="nb-grid-page__meta">
                      base:1 · sm:1 · md:2 · lg:3
                    </Text>
                  </div>
                </GridItem>
              ))}
            </Grid>
          </div>
        </div>
      </Panel>

      {/* 2. Interactive Fluid Grid Playground */}
      <Panel
        scooped
        outline="200"
        title="Fluid Tracks & Gap Playground"
        headerActions={
          <span className="nb-grid-page__badge">
            <Squares2X2Icon width={14} height={14} aria-hidden="true" />
            <Text component="span" variant="caption">
              gap=&quot;{playgroundGap}&quot; (--nb-{playgroundGap})
            </Text>
          </span>
        }
      >
        <div className="nb-grid-page__panel-stack">
          <Grid columns={{base: 1, md: 2, xl: 4}} gap={4} align="end">
            <GridItem>
              <SegmentedControl
                label="Columns mode"
                value={String(playgroundMode)}
                onValueChange={(val) => setPlaygroundMode(val as GridColumnsMode)}
                options={[
                  {value: 'auto-fit', label: 'auto-fit'},
                  {value: 'auto-fill', label: 'auto-fill'},
                  {value: '2', label: '2'},
                  {value: '3', label: '3'},
                  {value: '4', label: '4'},
                ]}
              />
            </GridItem>

            <GridItem>
              <SegmentedControl
                label="Min column (fluid)"
                value={minColumn}
                disabled={!isFluidMode}
                onValueChange={(val) => setMinColumn(val as GridMinColumn)}
                options={[
                  {value: 'S', label: 'S · 224px'},
                  {value: 'M', label: 'M · 320px'},
                  {value: 'L', label: 'L · 416px'},
                ]}
              />
            </GridItem>

            <GridItem>
              <SegmentedControl
                label="Token gap"
                value={String(playgroundGap)}
                onValueChange={(val) => setPlaygroundGap(val as GridSpace)}
                options={[
                  {value: '3', label: '3'},
                  {value: '4', label: '4'},
                  {value: '5', label: '5'},
                  {value: '6', label: '6'},
                  {value: '7', label: '7'},
                ]}
              />
            </GridItem>

            <GridItem>
              <SegmentedControl
                label="Items"
                value={itemCount}
                onValueChange={setItemCount}
                options={[
                  {value: '2', label: '2'},
                  {value: '3', label: '3'},
                  {value: '4', label: '4'},
                  {value: '6', label: '6'},
                ]}
              />
            </GridItem>
          </Grid>

          <Grid columns={playgroundMode} minColumn={minColumn} gap={playgroundGap}>
            {Array.from({length: count}, (_, index) => (
              <Panel key={index} surface="default" outline="200">
                <Text component="span" variant="caption">
                  CELL 0{index + 1} · {String(playgroundMode).toUpperCase()}
                </Text>
                <Text component="h3" variant="header6">
                  Modular Console Card
                </Text>
                <Text component="p" variant="body3">
                  {playgroundMode === 'auto-fill'
                    ? 'auto-fill preserves ghost tracks at minColumn width when fewer items exist.'
                    : playgroundMode === 'auto-fit'
                      ? 'auto-fit collapses empty tracks so cards stretch cleanly across the row.'
                      : `Locked to ${playgroundMode} equal fractional tracks with minmax(0, 1fr).`}
                </Text>
              </Panel>
            ))}
          </Grid>
        </div>
      </Panel>

      {/* 3. Spacing Scale Visuals */}
      <Panel scooped outline="200" title="Tokenized Spacing & Rhythm Scale">
        <Grid columns={{base: 1, md: 2, lg: 5}} gap={5}>
          {GAP_SCALE_PREVIEW.map(({space, token, px}) => (
            <Panel key={String(space)} surface="subtle" outline="200">
              <Text component="span" variant="caption">
                gap={String(space)} · {token} · {px}
              </Text>
              <Grid columns={3} gap={space}>
                {Array.from({length: 6}, (_, idx) => (
                  <div
                    key={idx}
                    className={`nb-grid-page__swatch ${
                      idx === 0 ? 'nb-grid-page__swatch--primary' : ''
                    }`}
                  />
                ))}
              </Grid>
            </Panel>
          ))}
        </Grid>
      </Panel>

      {/* 4. 12-Column Asymmetric Console & Bento Blueprint */}
      <Panel
        scooped
        outline="500"
        title="12-Column Console & Bento Blueprint"
        headerActions={
          <span className="nb-grid-page__badge">
            <ViewColumnsIcon width={14} height={14} aria-hidden="true" />
            <Text component="span" variant="caption">
              12 TRACKS · COLSPAN + COLSTART
            </Text>
          </span>
        }
        footerActions={
          <div className="nb-panel__bay-row">
            <Button variant="standard" size="S" text="Reset Layout" />
            <Button
              variant="filled"
              size="S"
              rounded="R"
              text="Deploy Grid"
              rightIcon={<ArrowRightIcon />}
            />
          </div>
        }
      >
        <Grid columns={{base: 1, md: 12}} gap={5}>
          <GridItem colSpan={{base: 1, md: 7}}>
            <Panel surface="default" outline="200">
              <Text component="span" variant="caption">
                7 / 12 COLS · FORM MODULE
              </Text>
              <Text component="h3" variant="header5">
                Mission Parameters
              </Text>
              <Grid columns={{base: 1, sm: 2}} gap={4}>
                <Input label="Designation" defaultValue="NCC-1701-D" fullWidth />
                <Input label="Sector" defaultValue="001 · Sol" fullWidth />
              </Grid>
            </Panel>
          </GridItem>

          <GridItem colSpan={{base: 1, md: 5}}>
            <Panel surface="elevated" outline="200">
              <Text component="span" variant="caption">
                5 / 12 COLS · STATUS MODULE
              </Text>
              <Text component="h3" variant="header5">
                Environmental Locks
              </Text>
              <Grid columns={1} gap={3}>
                <Switch label="Inertial dampers" defaultChecked />
                <Switch label="Subspace telemetry" defaultChecked />
              </Grid>
            </Panel>
          </GridItem>

          <GridItem colSpan={{base: 1, md: 4}}>
            <div className="nb-grid-page__tile nb-grid-page__tile--accent">
              <Text component="span" variant="caption">
                4 / 12 COLS
              </Text>
              <Text component="span" variant="header6">
                Core Temp · 1,420 K
              </Text>
            </div>
          </GridItem>

          <GridItem colSpan={{base: 1, md: 4}}>
            <div className="nb-grid-page__tile">
              <Text component="span" variant="caption">
                4 / 12 COLS
              </Text>
              <Text component="span" variant="header6">
                Warp Output · 94.2%
              </Text>
            </div>
          </GridItem>

          <GridItem colSpan={{base: 1, md: 4}}>
            <div className="nb-grid-page__tile">
              <Text component="span" variant="caption">
                4 / 12 COLS
              </Text>
              <Text component="span" variant="header6">
                Shield Grid · Nominal
              </Text>
            </div>
          </GridItem>
        </Grid>
      </Panel>

      {/* 5. CSS Subgrid Baseline Alignment */}
      <Panel
        scooped
        outline="200"
        title="CSS Subgrid Row Alignment"
        headerActions={
          <Switch
            label="Subgrid"
            checked={subgridEnabled}
            onCheckedChange={setSubgridEnabled}
          />
        }
      >
        <div className="nb-grid-page__panel-stack">
          <Text component="p" variant="body3" className="nb-grid-page__meta">
            Toggle <code>subgrid=&quot;rows&quot;</code> to compare ragged card baselines against
            shared row tracks across sibling cards with uneven title and body lengths.
          </Text>

          <Grid columns={{base: 1, md: 3}} gap={5} rowGap={subgridEnabled ? 3 : 5}>
            {SUBGRID_CARDS.map((card) => (
              <GridItem
                key={card.code}
                rowSpan={subgridEnabled ? 4 : undefined}
                subgrid={subgridEnabled ? 'rows' : false}
                className={
                  subgridEnabled
                    ? 'nb-grid-page__subgrid-card'
                    : 'nb-grid-page__subgrid-card nb-grid-page__subgrid-card--stacked'
                }
              >
                <Text component="span" variant="caption">
                  {card.code}
                </Text>
                <Text component="h3" variant="header5">
                  {card.title}
                </Text>
                <Text component="p" variant="body3">
                  {card.body}
                </Text>
                <div className="nb-grid-page__subgrid-footer">
                  <Button size="S" variant="standard" rounded="R" text={card.action} />
                </div>
              </GridItem>
            ))}
          </Grid>
        </div>
      </Panel>

      {/* 6. Adaptive Full-Height Grid */}
      <Panel
        scooped
        outline="200"
        title="Adaptive Full-Height Grid"
        headerActions={
          <Switch
            label="fullHeight"
            checked={fullHeightEnabled}
            onCheckedChange={setFullHeightEnabled}
          />
        }
      >
        <div className="nb-grid-page__panel-stack">
          <Text component="p" variant="body3" className="nb-grid-page__meta">
            Set <code>fullHeight</code> on <code>Grid</code> so rows and items stretch to fill an
            enclosing viewport-sized <code>Panel</code>, while still adapting and scrolling cleanly
            when the container shrinks below the content&apos;s natural height.
          </Text>

          <Slider
            label="Enclosing Panel Height"
            value={stageHeight}
            min={240}
            max={640}
            step={20}
            unit="px"
            stops={[240, 360, 460, 560, 640]}
            onValueChange={setStageHeight}
          />

          <Panel
            surface="elevated"
            title="Viewport Shell Preview"
            className="nb-grid-page__height-stage"
            style={{height: `${stageHeight}px`}}
          >
            <Grid columns="auto-fit" minColumn="M" gap={5} fullHeight={fullHeightEnabled}>
              {[
                {
                  code: 'SYS-01',
                  title: 'Ship Configuration',
                  body: 'Stretches to match the row height and expands with the parent shell.',
                },
                {
                  code: 'SYS-02',
                  title: 'Flight Systems',
                  body: 'No extra CSS required — pass fullHeight directly on Grid.',
                },
                {
                  code: 'SYS-03',
                  title: 'Power & Reactor Bus',
                  body: 'Rows distribute remaining vertical space evenly.',
                },
                {
                  code: 'SYS-04',
                  title: 'Bridge Log',
                  body: 'Shrink the slider below 320px to verify overflow scrolling stays intact.',
                },
              ].map((item) => (
                <Panel key={item.code} surface="default" outline="200">
                  <Text component="span" variant="caption">
                    {item.code}
                  </Text>
                  <Text component="h3" variant="header6">
                    {item.title}
                  </Text>
                  <Text component="p" variant="body3">
                    {item.body}
                  </Text>
                </Panel>
              ))}
            </Grid>
          </Panel>
        </div>
      </Panel>
    </div>
  );
};
