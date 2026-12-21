import {useState} from 'react';
import {
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  PencilIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import {Button} from '../components/button/Button.tsx';
import {IconButton} from '../components/button/IconButton.tsx';
import {Grid} from '../components/grid/Grid.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {Input} from '../components/input/Input.tsx';
import {Checkbox} from '../components/checkbox/Checkbox.tsx';
import {RadioGroup} from '../components/radioGroup/RadioGroup.tsx';
import {Select} from '../components/select/Select.tsx';
import {Menu} from '../components/menu/Menu.tsx';
import {Sheet} from '../components/sheet/Sheet.tsx';
import {Dialog} from '../components/dialog/Dialog.tsx';
import {Horizon} from '../components/horizon/Horizon.tsx';
import {ThemeProvider} from '../components/themeProvider/ThemeProvider.tsx';
import {useTheme} from '../components/themeProvider/themeContext.ts';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';
import {
  STYLE_PROPOSITIONS,
  type StyleProposition,
  type StylePropositionId,
} from '../styles/restylePropositions.ts';
import type {DevPageId} from '../App.tsx';

type StyleStudioPageProps = {
  activeStyleId: StylePropositionId;
  onSelectStyle: (id: StylePropositionId) => void;
  onNavigate: (page: DevPageId) => void;
};

const sampleItems = [
  {value: 'edit', text: 'Inspect deck', leftIcon: <PencilIcon width={16} height={16}/>},
  {value: 'add', text: 'Log entry', leftIcon: <PlusIcon width={16} height={16}/>},
  {value: 'sep', separator: true},
  {value: 'purge', text: 'Purge cache', leftIcon: <TrashIcon width={16} height={16}/>},
];

const sectorOptions = [
  {label: 'Sector 001 — Sol', value: 'sol'},
  {label: 'Sector 009 — Vulcan', value: 'vulcan'},
  {label: 'Sector 402 — Orion', value: 'orion'},
];

const StylePreviewCard = (props: {
  proposition: StyleProposition;
  isActive: boolean;
  onApply: () => void;
}) => {
  const {proposition, isActive, onApply} = props;
  const {theme} = useTheme();
  const [callsign, setCallsign] = useState('NCC-1701');
  const [telemetry, setTelemetry] = useState(true);
  const swatches = theme === 'dark' ? proposition.swatches.dark : proposition.swatches.light;

  return (
    <article
      data-nb-style={proposition.id}
      className={`nb-studio__card ${isActive ? 'nb-studio__card--active' : ''}`}
    >
      <div className="nb-studio__card-head">
        <div>
          <Text component="h3" variant="header4">
            {proposition.name}
          </Text>
          <Text component="p" variant="body4" className="nb-app__brand-sub">
            {proposition.fonts.display} + {proposition.fonts.mono}
          </Text>
          <Text component="p" variant="body4" className="nb-studio__corner-note">
            {proposition.cornerSignature}
          </Text>
        </div>
        <Text component="span" variant="caption" className="nb-studio__badge">
          {proposition.delta}
        </Text>
      </div>

      <Text component="p" variant="body3">
        {proposition.tagline}
      </Text>

      <div className="nb-studio__swatches" aria-label={`${proposition.name} palette`}>
        {swatches.map((hex) => (
          <span
            key={hex}
            className="nb-studio__swatch"
            style={{backgroundColor: hex}}
            title={hex}
          />
        ))}
      </div>

      <Panel
        surface="elevated"
        outline="200"
        renderTitle={
          <Text component="h4" variant="header6">
            Console Specimen
          </Text>
        }
      >
        <Input
          size="S"
          label="Vessel ID"
          value={callsign}
          onChange={(e) => setCallsign(e.target.value)}
          helperText="Monospace console readout"
        />

        <Checkbox
          size="S"
          checked={telemetry}
          onCheckedChange={(checked) => setTelemetry(checked === true)}
          label="Live telemetry feed"
        />

        <RadioGroup
          size="S"
          orientation="horizontal"
          defaultValue="impulse"
          items={[
            {value: 'impulse', label: 'Impulse'},
            {value: 'warp', label: 'Warp'},
          ]}
        />

        <div className="nb-studio__mini-actions">
          <IconButton
            variant="standard"
            size="S"
            rounded="L"
            icon={<Cog6ToothIcon/>}
            aria-label="Configure"
          />
          <Button variant="standard" size="S" rounded="Default" text="Base"/>
          <Button variant="outlined" size="S" rounded="Default" text="Corner"/>
          <Button
            variant="filled"
            size="S"
            rounded="R"
            rightIcon={isActive ? <CheckIcon/> : <ArrowRightIcon/>}
            text={isActive ? 'Active' : 'Use style'}
            onClick={onApply}
          />
        </div>
      </Panel>

      <ul className="nb-studio__changes">
        {proposition.changes.map((line) => (
          <li key={line}>
            <Text component="span" variant="body4">
              {line}
            </Text>
          </li>
        ))}
      </ul>
    </article>
  );
};

export const StyleStudioPage = (props: StyleStudioPageProps) => {
  const {activeStyleId, onSelectStyle, onNavigate} = props;
  const {flash} = useFlash();
  const toast = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="nb-studio">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header1">
          Nebula Restyle Propositions
        </Text>
        <Text component="p" variant="body1" className="nb-demo-page-header__sub">
          Same meaning, same goal, same LCARS + 1970s Bauhaus DNA — compare the repaired
          baseline side by side with four evolved visual directions, or apply any proposition
          globally across every page and component in Light or Dark mode.
        </Text>
      </div>

      <Grid as="section" columns="auto-fit" minColumn="M" gap={5}>
        <Panel
          surface="elevated"
          outline="200"
          renderTitle={<Text component="h2" variant="header5">Core Meaning & Goal</Text>}
        >
          <ul className="nb-studio__pillars">
            <li>
              <Text component="span" variant="body3">
                <strong>1970s Space-Age Optimism:</strong> tactile ceramic bone, matte graphite,
                and one disciplined signal orange — never noisy neon cyberpunk.
              </Text>
            </li>
            <li>
              <Text component="span" variant="body3">
                <strong>Bauhaus Geometric Clarity:</strong> flat planar surfaces, crisp 2px→3px
                ring borders, functional grid hierarchy.
              </Text>
            </li>
            <li>
              <Text component="span" variant="body3">
                <strong>LCARS Structural Grammar:</strong> unified sculpted SVG <code>Panel</code>{' '}
                hulls, pill/half-pill button stacking, whole-UI Flash + LCARS Elbow Toast feedback.
              </Text>
            </li>
          </ul>
        </Panel>

        <Panel
          surface="elevated"
          outline="200"
          renderTitle={<Text component="h2" variant="header5">UX/UI Fixes Applied</Text>}
        >
          <ul className="nb-studio__pillars">
            <li>
              <Text component="span" variant="body3">
                Fixed heading line-heights (2.2 → 1.1–1.4), fluid clamp() curves, optical display
                tracking, and IconButton rounded-corner centering.
              </Text>
            </li>
            <li>
              <Text component="span" variant="body3">
                Fixed too-small 10px Menu/Select/Sheet items and static 12px Button/Checkbox/Radio
                labels so typography scales across S / M / L.
              </Text>
            </li>
            <li>
              <Text component="span" variant="body3">
                Fixed Select & Sheet portal size scoping, Panel <code>round=&quot;lg&quot;</code> corner
                clipping, dark-mode document theming, Tokens page bugs, and Full Frame trap.
              </Text>
            </li>
          </ul>
        </Panel>
      </Grid>

      <section className="nb-demo-col">
        <Text component="h2" variant="header2">
          Compare All 4 Styles Live
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Each card renders real Nebula components scoped purely to that style&apos;s design tokens —
          compare <strong>Original</strong>, <strong>Apollo Ceramic</strong>,{' '}
          <strong>Bauhaus &apos;74</strong>, and <strong>Gemini Orbital</strong> side by side, or
          click <strong>Use style</strong> to apply globally across every page and the Component Lab.
        </Text>
        <Grid columns="auto-fit" minColumn="L" gap={6}>
          {STYLE_PROPOSITIONS.map((proposition) => (
            <StylePreviewCard
              key={proposition.id}
              proposition={proposition}
              isActive={proposition.id === activeStyleId}
              onApply={() => {
                onSelectStyle(proposition.id);
                toast.info({
                  title: `${proposition.name} active`,
                  description: 'All dev pages and overlays now use this style proposition.',
                });
              }}
            />
          ))}
        </Grid>
      </section>

      <section className="nb-demo-col">
        <Text component="h2" variant="header2">
          All Components — Active Style Overview
        </Text>
        <Grid columns="auto-fit" minColumn="M" gap={5}>
          <Panel
            surface="elevated"
            outline="200"
            renderTitle={<Text component="h3" variant="header6">Actions & IconButton</Text>}
            renderActions={
              <Button variant="text" size="S" text="Open Buttons page →" onClick={() => onNavigate('buttons')}/>
            }
          >
            <div className="nb-demo-menu__row">
              <Button variant="filled" size="S" rounded="R" text="Primary" rightIcon={<SparklesIcon/>}/>
              <Button variant="outlined" size="S" text="Outlined"/>
              <Button variant="standard" size="S" text="Standard"/>
              <Button variant="text" size="S" text="Text"/>
              <IconButton variant="standard" size="S" rounded="L" icon={<BellIcon/>} aria-label="Alerts"/>
            </div>
          </Panel>

          <Panel
            surface="elevated"
            outline="200"
            renderTitle={<Text component="h3" variant="header6">Overlays: Select, Menu, Sheet, Dialog</Text>}
            renderActions={
              <Button variant="text" size="S" text="Open Overlays page →" onClick={() => onNavigate('selectDialog')}/>
            }
          >
            <div className="nb-demo-menu__row">
              <Select
                size="S"
                placeholder="Pick sector"
                variant="standard"
                indicator={<ChevronDownIcon width={16} height={16}/>}
                items={sectorOptions}
              />
              <Menu
                size="S"
                variant="outlined"
                text="Menu"
                indicator={<ChevronDownIcon width={16} height={16}/>}
                items={sampleItems}
                onSelect={(v) => toast.info({title: `Menu: ${v}`})}
              />
              <Sheet
                size="S"
                variant="standard"
                text="Sheet"
                title="Quick actions"
                description="Bottom sheet drawer"
                items={sampleItems}
                onSelect={(v) => toast.info({title: `Sheet: ${v}`})}
              />
              <Dialog
                size="S"
                variant="outlined"
                text="Dialog"
                title="Confirm maneuver"
                description="Engage warp drive to Sector 001?"
                open={dialogOpen}
                onOpenChange={setDialogOpen}
              >
                <div className="nb-recipe-actions">
                  <Button variant="standard" size="S" text="Cancel" onClick={() => setDialogOpen(false)}/>
                  <Button
                    variant="filled"
                    size="S"
                    rounded="R"
                    text="Engage"
                    onClick={() => {
                      setDialogOpen(false);
                      flash('success');
                      toast.success({title: 'Course laid in', description: 'Warp drive engaged.'});
                    }}
                  />
                </div>
              </Dialog>
            </div>
          </Panel>

          <Panel
            surface="elevated"
            outline="200"
            renderTitle={<Text component="h3" variant="header6">Feedback: Flash + Toast</Text>}
            renderActions={
              <Button variant="text" size="S" text="Open Toast / Flash →" onClick={() => onNavigate('toast')}/>
            }
          >
            <div className="nb-demo-menu__row">
              <Button
                variant="filled"
                size="S"
                rounded="R"
                text="Success pair"
                onClick={() => {
                  flash('success');
                  toast.success({title: 'Telemetry synced', description: 'All systems nominal.'});
                }}
              />
              <Button
                variant="outlined"
                size="S"
                text="Error pair"
                onClick={() => {
                  flash('error');
                  toast.error({title: 'Shields offline', description: 'Rerouting auxiliary power.'});
                }}
              />
            </div>
          </Panel>

          <Panel
            surface="elevated"
            outline="200"
            renderTitle={<Text component="h3" variant="header6">Nested ThemeProvider Island</Text>}
            renderActions={
              <Button variant="text" size="S" text="Open Landing →" onClick={() => onNavigate('landing')}/>
            }
          >
            <ThemeProvider theme="dark">
              <div
                style={{
                  backgroundColor: 'var(--nb-background-primary)',
                  padding: 'var(--nb-4)',
                  borderRadius: 'var(--nb-border-radius-default)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--nb-3)',
                }}
              >
                <Text component="span" variant="body3">
                  Subtree dark island
                </Text>
                <Button variant="filled" size="S" rounded="R" text="Docked"/>
              </div>
            </ThemeProvider>
          </Panel>
        </Grid>

        <Horizon numLines={9} lineThickness={8} distance={6} distanceGrowthFactor={1} thicknessDecayFactor={0.88} aria-hidden="true"/>
      </section>
    </div>
  );
};
