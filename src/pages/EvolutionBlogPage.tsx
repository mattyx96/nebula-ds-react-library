import {useState} from 'react';
import {
  ArrowRightIcon,
  BellIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';
import {Button} from '../components/button/Button.tsx';
import {IconButton} from '../components/button/IconButton.tsx';
import {Dialog} from '../components/dialog/Dialog.tsx';
import {Horizon} from '../components/horizon/Horizon.tsx';
import {Input} from '../components/input/Input.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {ScoopActionGroup, ScoopedPanel} from '../components/scoopedPanel/ScoopedPanel.tsx';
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

/**
 * Editorial retrospective remembering Classic Nebula (v0.3) and documenting
 * every architectural, typographic, ergonomic, and visual leap shipped in
 * Nebula 2.0 (Apollo Ceramic default + Sculpted Hulls + Tactile Hardware).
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
    <article className="nb-blog">
      <header className="nb-blog__hero">
        <div className="nb-blog__meta">
          <Text component="span" variant="caption" className="nb-blog__pill">
            DESIGN SYSTEM CHRONICLE · v0.3 → v2.0
          </Text>
          <Text component="span" variant="body4">
            Nebula Design System · Retrospective &amp; Architecture Notes
          </Text>
        </div>

        <Text component="h1" variant="display2">
          From Static Frames to Sculpted Ceramic
        </Text>

        <Text component="p" variant="body1" className="nb-blog__lead">
          A record of where Nebula began — bone neutrals, Orbitron headers, rigid LCARS elbow
          connectors — and how we rebuilt its geometry, typography, overlays, and tactile controls
          into a cohesive 2.0 release without losing a drop of its 1970s space-age soul.
        </Text>
      </header>

      {/* ====================================================================
       * CHAPTER 1: REMEMBERING CLASSIC NEBULA
       * ==================================================================== */}
      <section className="nb-blog__chapter">
        <div className="nb-blog__chapter-head">
          <Text component="span" variant="caption" className="nb-lab__eyebrow">
            01 · REMEMBERING THE ORIGINAL
          </Text>
          <Text component="h2" variant="header2">
            What v0.3 Got Right — and Where It Hurt
          </Text>
        </div>

        <div className="nb-blog__prose">
          <Text component="p" variant="body2">
            Original Nebula (v0.3) had an unmistakable personality from day one: warm bone paper
            (<code>#E9E9E1</code>), matte graphite ink (<code>#3E3E3D</code>), one disciplined
            signal orange (<code>#E6873E</code>), Orbitron display type paired with Roboto Mono
            console copy, and the signature single-heavy-corner LCARS gesture.
          </Text>
          <Text component="p" variant="body2">
            In real applications, however, several rough edges held it back: heading line-heights
            sat at <code>1.8–2.2</code> with broken <code>-3.375rem + 14vw</code> fluid clamps,
            size-<code>S</code> menu and select items shrank to an unreadable <code>10px</code>,
            buttons were oversized (<code>43 / 59 / 69px</code>), dark mode felt flat on muddy
            mid-gray (<code>#3E3E3D / #575757</code>), and multi-div <code>FramePanel</code> elbows
            broke whenever titles wrapped or containers tightened.
          </Text>
        </div>

        {/* Live Side-by-Side: Classic v0.3 vs Apollo Ceramic 2.0 */}
        <div className="nb-blog__compare">
          <ThemeProvider theme={theme} stylePreset="classic">
            <div className="nb-blog__specimen">
              <Text component="span" variant="caption" className="nb-lab__eyebrow">
                THEN · CLASSIC NEBULA (v0.3 PRESET)
              </Text>
              <Text component="h3" variant="header4">
                Bone &amp; Graphite
              </Text>
              <Text component="p" variant="body3">
                Orbitron + Roboto Mono · 43 / 59 / 69px controls · #E9E9E1 light / #3E3E3D dark.
                Still available via <code>stylePreset=&quot;classic&quot;</code>.
              </Text>
              <div className="nb-blog__swatches" aria-label="Classic Nebula palette">
                {['#E9E9E1', '#DEDED3', '#3E3E3D', '#E6873E', '#E35A3D'].map((hex) => (
                  <span key={hex} className="nb-blog__swatch" style={{backgroundColor: hex}}/>
                ))}
              </div>
              <div className="nb-blog__stack-demo">
                <Button size="S" variant="standard" rounded="Default" text="Inspect"/>
                <Button size="S" variant="filled" rounded="R" text="Launch"/>
                <IconButton
                  size="M"
                  variant="outlined"
                  rounded="R"
                  icon={<SparklesIcon/>}
                  aria-label="Classic icon button"
                />
              </div>
            </div>
          </ThemeProvider>

          <ThemeProvider theme={theme} stylePreset="apollo-ceramic">
            <div className="nb-blog__specimen nb-blog__specimen--accent">
              <Text component="span" variant="caption" className="nb-lab__eyebrow">
                NOW · APOLLO CERAMIC (2.0 DEFAULT)
              </Text>
              <Text component="h3" variant="header4">
                Alabaster &amp; Anodized Slate
              </Text>
              <Text component="p" variant="body3">
                Orbitron + IBM Plex Mono · 36 / 46 / 56px ergonomic controls · #F4F2EC light /
                #1B1D20 dark · matched optical IconButton compensation.
              </Text>
              <div className="nb-blog__swatches" aria-label="Apollo Ceramic palette">
                {['#F4F2EC', '#EAE6DC', '#222428', '#E87424', '#C94A29'].map((hex) => (
                  <span key={hex} className="nb-blog__swatch" style={{backgroundColor: hex}}/>
                ))}
              </div>
              <div className="nb-blog__stack-demo">
                <Button size="S" variant="standard" rounded="Default" text="Inspect"/>
                <Button size="S" variant="filled" rounded="R" text="Launch"/>
                <IconButton
                  size="M"
                  variant="outlined"
                  rounded="R"
                  icon={<SparklesIcon/>}
                  aria-label="Apollo Ceramic icon button"
                />
              </div>
            </div>
          </ThemeProvider>
        </div>

        <div className="nb-blog__callout">
          <Text component="span" variant="header5">
            Four built-in style presets, zero generated-token hacks
          </Text>
          <Text component="p" variant="body3">
            Every consumer updating to 2.0 gets <strong>Apollo Ceramic</strong> automatically out of
            the box, and can switch at any time via{' '}
            <code>
              &lt;ThemeProvider stylePreset=&quot;bauhaus-74&quot; | &quot;gemini-orbital&quot; |
              &quot;classic&quot; /&gt;
            </code>
            .
          </Text>
        </div>
      </section>

      {/* ====================================================================
       * CHAPTER 2: FROM FRAMEPANEL TO SCOOPEDPANEL
       * ==================================================================== */}
      <section className="nb-blog__chapter">
        <div className="nb-blog__chapter-head">
          <Text component="span" variant="caption" className="nb-lab__eyebrow">
            02 · STRUCTURAL EVOLUTION
          </Text>
          <Text component="h2" variant="header2">
            Retiring FramePanel &amp; FrameConnector for ScoopedPanel
          </Text>
        </div>

        <div className="nb-blog__prose">
          <Text component="p" variant="body2">
            In v0.3, page frames were assembled from separate <code>FrameConnector</code> elbow
            bars bolted around a body. They required an all-or-nothing <code>inverse</code> toggle
            just to move tools to the right edge, depended on brittle container thresholds, and left
            jagged gaps when header actions grew.
          </Text>
          <Text component="p" variant="body2">
            In 2.0, <strong><code>ScoopedPanel</code></strong> replaces both{' '}
            <code>FramePanel</code> and <code>FrameConnector</code> with one continuous,
            <code>ResizeObserver</code>-measured SVG hull. Every outer corner, shoulder, and concave
            fillet shares the exact same compass radius (driven by each preset&apos;s{' '}
            <code>--nb-scoop-base-r</code> token or an explicit <code>cornerRadius</code> prop).
            Titles dock outside the hull by default (or stay inside the raised roof with{' '}
            <code>titlePlacement=&quot;inside&quot;</code>), actions dock independently on the left
            flank, right flank, or both at once, and <code>ScoopActionGroup</code> automatically
            collapses crowded bays into a three-dots overflow menu on mobile widths.
          </Text>
        </div>

        <ScoopedPanel
          tabTitle={<Text component="span" variant="header5">Live ScoopedPanel Specimen</Text>}
          badge="REPLACES FRAMEPANEL"
          headerActions={
            <ScoopActionGroup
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
            <ScoopActionGroup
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
          <Text component="p" variant="body2">
            One closed SVG path adapts in real time to whatever title, header, flank, and footer
            controls you place around it — no fixed elbow components, no broken wrap thresholds.
          </Text>
        </ScoopedPanel>
      </section>

      {/* ====================================================================
       * CHAPTER 3: LCARS HORIZONTAL BUTTON STACKING
       * ==================================================================== */}
      <section className="nb-blog__chapter">
        <div className="nb-blog__chapter-head">
          <Text component="span" variant="caption" className="nb-lab__eyebrow">
            03 · DESIGN LANGUAGE GRAMMAR
          </Text>
          <Text component="h2" variant="header2">
            Codifying Pill &amp; Half-Pill Button Stacking
          </Text>
        </div>

        <div className="nb-blog__prose">
          <Text component="p" variant="body2">
            Early screens occasionally pointed a heavy rounded corner inward into the next button (
            <code>&gt; - -</code>) or repeated caps across every sibling (<code>&gt; &gt; &gt;</code>
            ). Nebula 2.0 codifies horizontal stacking directly into{' '}
            <code>docs/DESIGN_LANGUAGE.md</code> and enforces it automatically inside{' '}
            <code>ScoopActionGroup</code>: adjacent buttons in a row must form either a{' '}
            <strong>full pill</strong> (<code>&lt; - - - &gt;</code>) or a{' '}
            <strong>half-pill</strong> (<code>- - - &gt;</code> / <code>&lt; - - -</code>).
          </Text>
        </div>

        <div className="nb-blog__compare">
          <Panel
            surface="subtle"
            outline="200"
            renderTitle={<Text component="span" variant="header6">Full Pill (&lt; - - &gt;)</Text>}
          >
            <div className="nb-blog__stack-demo">
              <Button size="S" variant="standard" rounded="L" text="Overview"/>
              <Button size="S" variant="standard" rounded="Default" text="Logs"/>
              <Button size="S" variant="filled" rounded="R" text="Deploy"/>
            </div>
          </Panel>

          <Panel
            surface="subtle"
            outline="200"
            renderTitle={<Text component="span" variant="header6">Half-Pill (- - &gt;)</Text>}
          >
            <div className="nb-blog__stack-demo">
              <Button size="S" variant="standard" rounded="Default" text="Discard"/>
              <Button size="S" variant="standard" rounded="Default" text="Reset"/>
              <Button size="S" variant="filled" rounded="R" text="Commit"/>
            </div>
          </Panel>
        </div>
      </section>

      {/* ====================================================================
       * CHAPTER 4: TACTILE HARDWARE & ATMOSPHERIC OVERLAYS
       * ==================================================================== */}
      <section className="nb-blog__chapter">
        <div className="nb-blog__chapter-head">
          <Text component="span" variant="caption" className="nb-lab__eyebrow">
            04 · NEW COMPONENTS &amp; UPGRADED OVERLAYS
          </Text>
          <Text component="h2" variant="header2">
            Tactile Hardware Controls, Frosted Modals &amp; Orbital Toasts
          </Text>
        </div>

        <div className="nb-blog__prose">
          <Text component="p" variant="body2">
            Nebula 2.0 expands the library with Dieter Rams / Braun-inspired physical detents:{' '}
            <code>Switch</code> (detent rocker), <code>SegmentedControl</code> (gliding rail), and{' '}
            <code>Slider</code> (vernier fader with snap-detent stops). Existing overlays also got a
            ground-up visual upgrade: <code>Dialog</code> now floats a <code>ScoopedPanel</code>{' '}
            hull over a lighter, center-luminous frosted glass veil; <code>Toast</code> pairs a{' '}
            <code>rounded=&quot;L&quot;</code> orbital countdown capsule with a genuine Nebula{' '}
            <code>IconButton rounded=&quot;R&quot;</code>; <code>Input</code> supports LCARS stacked{' '}
            <code>action</code> end-caps; and <code>Horizon</code> defaults to planetary orbital
            curvature with <code>solar</code>, <code>telemetry</code>, and <code>classic</code>{' '}
            modes.
          </Text>
        </div>

        <div className="nb-blog__compare">
          <ScoopedPanel tabTitle={<Text component="span" variant="header5">Tactile Controls</Text>}>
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
          </ScoopedPanel>

          <ScoopedPanel tabTitle={<Text component="span" variant="header5">Overlays &amp; Stacked Input</Text>}>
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

            <div className="nb-blog__stack-demo">
              <Button
                size="S"
                variant="standard"
                rounded="L"
                text="Fire Orbital Toast"
                onClick={() =>
                  toast.info({
                    title: 'Orbital capsule live',
                    description: 'Built with real Nebula IconButton rounded="R".',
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
                badge="2.0"
                description="Center-luminous radial frost with 22px backdrop blur keeps focus calm in both Light and Dark themes."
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
          </ScoopedPanel>
        </div>

        <div className="nb-lab-horizon__viewport">
          <Horizon mode="orbital" curvature={40} numLines={12} lineThickness={10} height={170} aria-hidden="true"/>
        </div>
      </section>

      {/* ====================================================================
       * CHAPTER 5: SUMMARY MATRIX
       * ==================================================================== */}
      <section className="nb-blog__chapter">
        <div className="nb-blog__chapter-head">
          <Text component="span" variant="caption" className="nb-lab__eyebrow">
            05 · AT A GLANCE
          </Text>
          <Text component="h2" variant="header2">
            v0.3 vs Nebula 2.0 Summary
          </Text>
        </div>

        <table className="nb-blog__table">
          <thead>
            <tr>
              <th>Area</th>
              <th>Nebula v0.3</th>
              <th>Nebula 2.0</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Default visual system</td>
              <td>Bone #E9E9E1 + Roboto Mono + 43/59/69px buttons</td>
              <td>Apollo Ceramic default + Bauhaus &apos;74, Gemini Orbital &amp; Classic presets</td>
            </tr>
            <tr>
              <td>Page shell &amp; frames</td>
              <td><code>FramePanel</code> + <code>FrameConnector</code></td>
              <td>Unified <code>ScoopedPanel</code> + <code>ScoopActionGroup</code> (breaking removal)</td>
            </tr>
            <tr>
              <td>Typography</td>
              <td>2.2 line-heights, flat tracking, 10px small items</td>
              <td>Modular fluid <code>clamp()</code> ladder, per-font tracking, 12/14/16px S/M/L</td>
            </tr>
            <tr>
              <td>Overlays</td>
              <td>Flat dark scrim Dialog, rectangular Toast</td>
              <td>Frosted luminous <code>Dialog</code> hull, orbital capsule + <code>IconButton</code> <code>Toast</code></td>
            </tr>
            <tr>
              <td>Inputs &amp; Controls</td>
              <td>Input, Checkbox, RadioGroup, Select</td>
              <td>+ <code>Switch</code>, <code>SegmentedControl</code>, <code>Slider</code>, stacked <code>Input</code></td>
            </tr>
            <tr>
              <td>Horizon</td>
              <td>Static monochrome stripes</td>
              <td><code>orbital</code> (default), <code>solar</code>, <code>telemetry</code>, <code>classic</code></td>
            </tr>
          </tbody>
        </table>

        <div className="nb-blog__footer-cta">
          <div>
            <Text component="h3" variant="header5">
              Ready to upgrade an existing Nebula app?
            </Text>
            <Text component="p" variant="body3" className="nb-app__brand-sub">
              Read <code>docs/MIGRATION.md</code> for step-by-step breaking-change recipes, or test
              every primitive interactively in the Component Lab.
            </Text>
          </div>
          <div className="nb-blog__stack-demo">
            <Button
              size="S"
              variant="standard"
              rounded="L"
              text="Style Studio"
              onClick={() => onNavigate('studio')}
            />
            <Button
              size="S"
              variant="filled"
              rounded="R"
              rightIcon={<ArrowRightIcon/>}
              text="Component Lab"
              onClick={() => onNavigate('lab')}
            />
          </div>
        </div>
      </section>
    </article>
  );
};
