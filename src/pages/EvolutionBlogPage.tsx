import {useState} from 'react';
import {
  ArrowRightIcon,
  BellIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';
import {Button} from '../components/button/Button.tsx';
import {Dialog} from '../components/dialog/Dialog.tsx';
import {Grid, GridItem} from '../components/grid/Grid.tsx';
import {Horizon} from '../components/horizon/Horizon.tsx';
import {Input} from '../components/input/Input.tsx';
import {Panel, PanelActionGroup} from '../components/panel/Panel.tsx';
import {SegmentedControl} from '../components/segmentedControl/SegmentedControl.tsx';
import {Slider} from '../components/slider/Slider.tsx';
import {Switch} from '../components/switch/Switch.tsx';
import {ThemeProvider} from '../components/themeProvider/ThemeProvider.tsx';
import {useTheme} from '../components/themeProvider/themeContext.ts';
import {Text} from '../components/typography/Typography.tsx';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';
import type {DevPageId} from '../App.tsx';

type EvolutionBlogPageProps = {
  onNavigate: (page: DevPageId) => void;
};

const SWATCH_TOKENS = [
  {label: 'Background primary', token: 'var(--nb-background-primary)'},
  {label: 'Background secondary', token: 'var(--nb-background-secondary-default)'},
  {label: 'Contrast ink', token: 'var(--nb-background-contrast-primary-500)'},
  {label: 'Primary accent', token: 'var(--nb-primary-500)'},
  {label: 'Secondary accent', token: 'var(--nb-secondary-500)'},
];

const EVOLUTION_MATRIX = [
  {
    area: 'Default visual system',
    v03: 'Bone #E9E9E1 + Roboto Mono + 43 / 59 / 69 px buttons',
    v20: 'Apollo Ceramic default + Bauhaus ’74, Gemini Orbital & Classic presets',
  },
  {
    area: 'Page shell & frames',
    v03: 'FramePanel + FrameConnector elbows',
    v20: 'Unified Panel + PanelActionGroup (flat & sculpted)',
  },
  {
    area: 'Typography',
    v03: '2.2 line-heights, flat tracking, 10 px small items',
    v20: 'Modular fluid clamp() ladder, per-font tracking, 12 / 14 / 16 px S/M/L',
  },
  {
    area: 'Overlays',
    v03: 'Flat dark scrim Dialog, rectangular Toast',
    v20: 'Frosted luminous Dialog hull, Minimal LCARS Elbow Toast',
  },
  {
    area: 'Inputs & controls',
    v03: 'Input, Checkbox, RadioGroup, Select',
    v20: '+ Switch, SegmentedControl, Slider, stacked Input',
  },
  {
    area: 'Horizon & accessibility',
    v03: 'Static monochrome stripes, classic dark contrast gaps',
    v20: 'Orbital/solar/telemetry Horizon, WCAG AA presets, vitest-axe + addon-a11y',
  },
];

/**
 * Editorial retrospective remembering Classic Nebula (v0.3) and documenting
 * every architectural, typographic, ergonomic, and visual leap shipped in
 * Nebula 2.0 using only Nebula Design System components and the 3-tier
 * Panel surface hierarchy (`elevated` -> `default` -> `subtle`).
 */
export const EvolutionBlogPage = ({onNavigate}: EvolutionBlogPageProps) => {
  const {theme} = useTheme();
  const {flash} = useFlash();
  const toast = useToast();

  const [demoSwitch, setDemoSwitch] = useState(true);
  const [demoMode, setDemoMode] = useState('apollo');
  const [demoPower, setDemoPower] = useState(68);
  const [demoCommand, setDemoCommand] = useState('ENGAGE // ORBIT 2.0');
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <Panel
      surface="elevated"
      title="Nebula 2.0 Evolution Story"
      headerActions={
        <PanelActionGroup
          items={[
            {
              id: 'ping',
              label: 'Status',
              icon: <BellIcon/>,
              iconOnly: true,
              variant: 'outlined',
              onClick: () =>
                toast.info({
                  title: 'Design system chronicle',
                  description: 'Viewing v0.3 to v2.0 architecture notes.',
                }),
            },
          ]}
        />
      }
      footerActions={
        <PanelActionGroup
          items={[
            {
              id: 'studio',
              label: 'Style Studio',
              onClick: () => onNavigate('studio'),
            },
            {
              id: 'lab',
              label: 'Component Lab',
              rightIcon: <ArrowRightIcon/>,
              variant: 'filled',
              onClick: () => onNavigate('lab'),
            },
          ]}
        />
      }
    >
      <Grid columns={1} gap={7}>
        {/* Hero */}
        <Grid columns={1} gap={4}>
          <Text component="span" variant="caption">
            DESIGN SYSTEM CHRONICLE · v0.3 → v2.0
          </Text>
          <Text component="h1" variant="display2">
            From Static Frames to Sculpted Ceramic
          </Text>
          <Text component="p" variant="body1">
            A record of where Nebula began — bone neutrals, Orbitron headers, rigid LCARS elbow
            connectors — and how we rebuilt its geometry, typography, overlays, and tactile controls
            into a cohesive 2.0 release without losing a drop of its 1970s space-age soul.
          </Text>
        </Grid>

        {/* Chapter 1: Remembering Classic Nebula (surface="default" auto-stepped from elevated) */}
        <Panel flat title="01 · What v0.3 Got Right — and Where It Hurt">
          <Text component="p" variant="body2">
            Original Nebula (v0.3) had an unmistakable personality from day one: warm bone paper,
            matte graphite ink, one disciplined signal orange, Orbitron display type paired with
            Roboto Mono console copy, and the signature single-heavy-corner LCARS gesture.
          </Text>
          <Text component="p" variant="body2">
            In real applications, however, several rough edges held it back: heading line-heights
            sat at 1.8–2.2 with broken fluid clamps, size-S menu and select items shrank to an
            unreadable 10 px, buttons were oversized (43 / 59 / 69 px), dark mode felt flat on
            muddy mid-gray, and multi-div FramePanel elbows broke whenever titles wrapped.
          </Text>

          {/* Nested Panels auto-step down to surface="subtle" */}
          <Grid columns="auto-fit" minColumn="M" gap={5}>
            <ThemeProvider theme={theme} stylePreset="classic">
              <Panel flat title="Then · Classic Nebula (v0.3)">
                <Text component="p" variant="body3">
                  Orbitron + Roboto Mono · 43 / 59 / 69 px controls · Bone &amp; Graphite tokens.
                  Still available via stylePreset=&quot;classic&quot;.
                </Text>
                <Grid columns={5} gap={2}>
                  {SWATCH_TOKENS.map((swatch) => (
                    <div
                      key={swatch.label}
                      aria-label={swatch.label}
                      style={{
                        height: 'var(--nb-6)',
                        borderRadius: 'var(--nb-border-radius-20)',
                        border: 'var(--nb-border-0-5) solid var(--nb-background-accent-500)',
                        backgroundColor: swatch.token,
                      }}
                    />
                  ))}
                </Grid>
                <Grid columns="auto-fit" minColumn="S" gap={3}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 'var(--nb-2)'}}>
                    <Button size="S" variant="standard" rounded="Default" text="Inspect"/>
                    <Button size="S" variant="filled" rounded="R" text="Launch"/>
                  </div>
                </Grid>
              </Panel>
            </ThemeProvider>

            <ThemeProvider theme={theme} stylePreset="apollo-ceramic">
              <Panel flat outline="500" title="Now · Apollo Ceramic (2.0 Default)">
                <Text component="p" variant="body3">
                  Michroma + Instrument Sans + Fragment Mono · 36 / 46 / 56 px ergonomic controls ·
                  Alabaster &amp; Anodized Slate with matched IconButton compensation.
                </Text>
                <Grid columns={5} gap={2}>
                  {SWATCH_TOKENS.map((swatch) => (
                    <div
                      key={swatch.label}
                      aria-label={swatch.label}
                      style={{
                        height: 'var(--nb-6)',
                        borderRadius: 'var(--nb-border-radius-20)',
                        border: 'var(--nb-border-0-5) solid var(--nb-background-accent-500)',
                        backgroundColor: swatch.token,
                      }}
                    />
                  ))}
                </Grid>
                <Grid columns="auto-fit" minColumn="S" gap={3}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 'var(--nb-2)'}}>
                    <Button size="S" variant="standard" rounded="Default" text="Inspect"/>
                    <Button size="S" variant="filled" rounded="R" text="Launch"/>
                  </div>
                </Grid>
              </Panel>
            </ThemeProvider>
          </Grid>

          <Panel flat title="Four built-in style presets, zero generated-token hacks">
            <Text component="p" variant="body3">
              Every consumer updating to 2.0 gets Apollo Ceramic automatically out of the box, and
              can switch at any time via ThemeProvider stylePreset=&quot;bauhaus-74&quot;,
              &quot;gemini-orbital&quot;, or &quot;classic&quot;.
            </Text>
          </Panel>
        </Panel>

        {/* Chapter 2: Unified Sculpted Panel */}
        <Panel flat title="02 · Retiring FramePanel & FrameConnector for Unified Panel">
          <Text component="p" variant="body2">
            In v0.3, page frames were assembled from separate FrameConnector elbow bars bolted around
            a body. In 2.0, the unified Panel replaces both: plain cards render as a zero-overhead
            flat CSS surface, while adding any carved bay prop automatically engages one continuous,
            ResizeObserver-measured SVG hull where every outer corner, shoulder, and concave fillet
            shares the exact same compass radius.
          </Text>

          <Panel
            title="Live Sculpted Panel Specimen"
            headerActions={
              <PanelActionGroup
                items={[
                  {
                    id: 'bell',
                    label: 'Ping',
                    icon: <BellIcon/>,
                    iconOnly: true,
                    onClick: () => toast.info({title: 'Ping acknowledged'}),
                  },
                  {
                    id: 'spark',
                    label: 'Boost',
                    icon: <SparklesIcon/>,
                    variant: 'outlined',
                    onClick: () => {
                      flash('success');
                      toast.success({title: 'Hull synchronized'});
                    },
                  },
                ]}
              />
            }
            footerActions={
              <PanelActionGroup
                items={[
                  {id: 'inspect', label: 'Open Lab', onClick: () => onNavigate('lab')},
                  {
                    id: 'studio',
                    label: 'Compare Styles',
                    icon: <ArrowRightIcon/>,
                    variant: 'filled',
                    onClick: () => onNavigate('studio'),
                  },
                ]}
              />
            }
          >
            <Text component="p" variant="body3">
              One closed SVG path adapts in real time to whatever title, header, flank, and footer
              controls you place around it — no fixed elbow components, no broken wrap thresholds.
            </Text>
          </Panel>
        </Panel>

        {/* Chapter 3: Horizontal Button Stacking */}
        <Panel flat title="03 · Codifying Pill & Half-Pill Button Stacking">
          <Text component="p" variant="body2">
            Nebula 2.0 codifies horizontal stacking directly into the design language and enforces
            it automatically inside PanelActionGroup: adjacent buttons in a row must form either a
            full pill (&lt; - - &gt;) or a half-pill (- - &gt; / &lt; - -).
          </Text>

          <Grid columns="auto-fit" minColumn="M" gap={5}>
            <Panel flat title="Full Pill (< - - >)">
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 'var(--nb-3)'}}>
                <Button size="S" variant="standard" rounded="L" text="Overview"/>
                <Button size="S" variant="standard" rounded="Default" text="Logs"/>
                <Button size="S" variant="filled" rounded="R" text="Deploy"/>
              </div>
            </Panel>

            <Panel flat title="Half-Pill (- - >)">
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 'var(--nb-3)'}}>
                <Button size="S" variant="standard" rounded="Default" text="Discard"/>
                <Button size="S" variant="standard" rounded="Default" text="Reset"/>
                <Button size="S" variant="filled" rounded="R" text="Commit"/>
              </div>
            </Panel>
          </Grid>
        </Panel>

        {/* Chapter 4: Tactile Hardware & Atmospheric Overlays */}
        <Panel flat title="04 · Tactile Hardware Controls, Frosted Modals & LCARS Elbow Toasts">
          <Text component="p" variant="body2">
            Nebula 2.0 expands the library with Braun-inspired physical detents: Switch (detent
            rocker), SegmentedControl (gliding rail), and Slider (vernier fader with snap-detent
            stops). Overlays also received a ground-up upgrade: Dialog floats a sculpted Panel hull
            over a center-luminous frosted veil, Toast frames a ceramic card inside an 8 px LCARS
            elbow, Input supports stacked action end-caps, and Horizon defaults to orbital curvature.
          </Text>

          <Grid columns="auto-fit" minColumn="M" gap={5}>
            <Panel title="Tactile Controls">
              <Switch
                label="Ceramic Shielding"
                description="Braun SK 4 ridged detent rocker"
                checked={demoSwitch}
                onCheckedChange={setDemoSwitch}
              />
              <SegmentedControl
                label="Flight Profile"
                value={demoMode}
                onValueChange={setDemoMode}
                options={[
                  {value: 'classic', label: 'Classic'},
                  {value: 'apollo', label: 'Apollo'},
                  {value: 'orbital', label: 'Orbital'},
                ]}
              />
              <Slider
                label="Vernier Output"
                value={demoPower}
                stops={[0, 25, 50, 75, 100]}
                onValueChange={setDemoPower}
              />
            </Panel>

            <Panel title="Overlays & Stacked Input">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  flash('success');
                  toast.success({
                    title: 'Transmission confirmed',
                    description: demoCommand || 'Signal sent',
                  });
                }}
              >
                <Input
                  label="LCARS Stacked Command"
                  value={demoCommand}
                  onChange={(e) => setDemoCommand(e.target.value)}
                  clearable
                  onClear={() => setDemoCommand('')}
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

              <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nb-3)'}}>
                <Button
                  size="S"
                  variant="standard"
                  rounded="L"
                  text="Fire LCARS Toast"
                  onClick={() =>
                    toast.info({
                      title: 'LCARS elbow live',
                      description: 'Constant-width 8 px concentric sweep over flat ceramic.',
                    })
                  }
                />
                <Dialog
                  open={dialogOpen}
                  onOpenChange={setDialogOpen}
                  size="S"
                  variant="outlined"
                  rounded="R"
                  text="Open Frosted Dialog"
                  title="Frosted Ceramic Modal"
                  description="Center-luminous radial frost with elevated hull keeps focus calm in both Light and Dark themes."
                  footerActions={
                    <Button
                      size="S"
                      variant="filled"
                      rounded="R"
                      text="Got it"
                      onClick={() => setDialogOpen(false)}
                    />
                  }
                />
              </div>
            </Panel>
          </Grid>

          <Panel flat style={{padding: 0, overflow: 'hidden'}}>
            <Horizon
              mode="orbital"
              curvature={40}
              numLines={12}
              lineThickness={10}
              height={170}
              aria-hidden="true"
            />
          </Panel>
        </Panel>

        {/* Chapter 5: Summary Matrix */}
        <Panel flat title="05 · v0.3 vs Nebula 2.0 Summary">
          <Grid columns="auto-fit" minColumn="M" gap={4}>
            {EVOLUTION_MATRIX.map((row) => (
              <GridItem key={row.area}>
                <Panel flat title={row.area}>
                  <Text component="span" variant="caption">
                    v0.3
                  </Text>
                  <Text component="p" variant="body3">
                    {row.v03}
                  </Text>
                  <Text component="span" variant="caption">
                    NEBULA 2.0
                  </Text>
                  <Text component="p" variant="body3">
                    {row.v20}
                  </Text>
                </Panel>
              </GridItem>
            ))}
          </Grid>
        </Panel>
      </Grid>
    </Panel>
  );
};
