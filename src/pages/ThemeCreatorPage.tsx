import {useEffect, useMemo, useState, type CSSProperties} from 'react';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  CheckIcon,
  ChevronDownIcon,
  ClipboardDocumentIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';
import {Button} from '../components/button/Button.tsx';
import {Grid} from '../components/grid/Grid.tsx';
import {Horizon} from '../components/horizon/Horizon.tsx';
import {Input} from '../components/input/Input.tsx';
import {Panel, PanelActionGroup} from '../components/panel/Panel.tsx';
import {SegmentedControl} from '../components/segmentedControl/SegmentedControl.tsx';
import {Select} from '../components/select/Select.tsx';
import {Slider} from '../components/slider/Slider.tsx';
import {Switch} from '../components/switch/Switch.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';
import {
  DEFAULT_CUSTOM_THEME,
  THEME_STARTERS,
  applyCustomTheme,
  buildCustomThemeCss,
  buildCustomThemeVars,
  clearCustomThemeFromSession,
  loadCustomThemeFromSession,
  normalizeHex,
  removeCustomTheme,
  saveCustomThemeToSession,
  type CustomThemeColors,
  type CustomThemeConfig,
  type DensityId,
  type FontPairingId,
} from '../styles/customTheme.ts';

type ColorFieldKey = keyof CustomThemeColors;

const COLOR_FIELDS: Array<{key: ColorFieldKey; label: string; hint: string}> = [
  {key: 'primary', label: 'Primary accent', hint: 'Filled buttons, focus rings'},
  {key: 'secondary', label: 'Secondary accent', hint: 'Danger & secondary actions'},
  {key: 'background', label: 'Page background', hint: 'App canvas & outer hull'},
  {key: 'surface', label: 'Surface / Paper', hint: 'Cards, inputs & overlays'},
  {key: 'text', label: 'Text & ink', hint: 'Body copy & default outlines'},
  {key: 'border', label: 'Border / Muted', hint: 'Panel strokes & dividers'},
];

const FONT_OPTIONS: Array<{value: FontPairingId; label: string}> = [
  {value: 'apollo', label: 'Apollo'},
  {value: 'bauhaus', label: 'Bauhaus'},
  {value: 'orbital', label: 'Orbital'},
  {value: 'classic', label: 'Classic'},
];

const DENSITY_OPTIONS: Array<{value: DensityId; label: string}> = [
  {value: 'compact', label: 'Compact'},
  {value: 'default', label: 'Default'},
  {value: 'spacious', label: 'Spacious'},
];

const ColorHexControl = (props: {
  label: string;
  hint: string;
  value: string;
  onChange: (nextHex: string) => void;
}) => {
  const {label, hint, value, onChange} = props;
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const normalizedDraft = normalizeHex(draft);
  const isInvalid = draft.trim().length > 0 && normalizedDraft === null;

  return (
    <div className="nb-theme-creator__color-row">
      <label className="nb-theme-creator__swatch-wrap" aria-label={`${label} color picker`}>
        <input
          type="color"
          className="nb-theme-creator__color-input"
          value={value}
          onChange={(e) => {
            const next = e.target.value.toLowerCase();
            setDraft(next);
            onChange(next);
          }}
        />
      </label>
      <Input
        size="S"
        label={label}
        helperText={isInvalid ? undefined : hint}
        errors={isInvalid ? ['Enter a valid 3 or 6 digit hex (e.g. #e87424)'] : undefined}
        value={draft}
        fullWidth
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          const parsed = normalizeHex(next);
          if (parsed) {
            onChange(parsed);
          }
        }}
        onBlur={() => {
          const parsed = normalizeHex(draft);
          if (parsed) {
            setDraft(parsed);
          } else {
            setDraft(value);
          }
        }}
      />
    </div>
  );
};

export interface ThemeCreatorPageProps {
  /** Called whenever the session-wide custom theme is applied or cleared. */
  onSessionThemeChange?: (activeConfig: CustomThemeConfig | null) => void;
}

export const ThemeCreatorPage = (props: ThemeCreatorPageProps) => {
  const {onSessionThemeChange} = props;
  const {flash} = useFlash();
  const toast = useToast();

  const [config, setConfig] = useState<CustomThemeConfig>(
    () => loadCustomThemeFromSession() ?? DEFAULT_CUSTOM_THEME
  );
  const [isSessionActive, setIsSessionActive] = useState<boolean>(
    () => loadCustomThemeFromSession() !== null
  );
  const [exportTab, setExportTab] = useState<'css' | 'json'>('css');
  const [previewCallsign, setPreviewCallsign] = useState('NCC-1701');
  const [previewShields, setPreviewShields] = useState(true);
  const [previewSector, setPreviewSector] = useState<string[]>(['sol']);

  const previewVars = useMemo(() => buildCustomThemeVars(config), [config]);
  const previewStyle = previewVars as CSSProperties;
  const previewScoopRadius = Number(previewVars['--nb-scoop-base-r']);

  const exportedCss = useMemo(() => buildCustomThemeCss(config), [config]);
  const exportedJson = useMemo(() => JSON.stringify(config, null, 2), [config]);
  const exportCode = exportTab === 'css' ? exportedCss : exportedJson;

  const updateColor = (key: ColorFieldKey, hex: string) => {
    setConfig((prev) => ({
      ...prev,
      colors: {
        ...prev.colors,
        [key]: hex,
      },
    }));
  };

  const handleApplyToSession = () => {
    applyCustomTheme(config);
    saveCustomThemeToSession(config);
    setIsSessionActive(true);
    onSessionThemeChange?.(config);
    flash('success');
    toast.success({
      title: 'Custom theme applied',
      description: 'Saved to session storage — active across all pages in this tab.',
    });
  };

  const handleResetSession = () => {
    removeCustomTheme();
    clearCustomThemeFromSession();
    setIsSessionActive(false);
    setConfig(DEFAULT_CUSTOM_THEME);
    onSessionThemeChange?.(null);
    toast.info({
      title: 'Custom theme cleared',
      description: 'Restored the active Nebula preset.',
    });
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportCode);
      toast.success({
        title: `${exportTab.toUpperCase()} copied`,
        description:
          exportTab === 'css'
            ? "Paste into your app CSS after 'nebula-ds-react-library/style'."
            : 'Theme JSON copied to clipboard.',
      });
    } catch {
      toast.error({
        title: 'Clipboard unavailable',
        description: 'Select the code block and copy manually.',
      });
    }
  };

  const handleDownloadCss = () => {
    const slug =
      config.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'nebula-theme';
    const blob = new Blob([exportedCss], {type: 'text/css;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}.css`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success({
      title: 'Downloaded CSS file',
      description: `Saved ${slug}.css — import it after nebula-ds-react-library/style.`,
    });
  };

  return (
    <div className="nb-theme-creator">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header1">
          Theme Creator
        </Text>
        <Text component="p" variant="body1" className="nb-demo-page-header__sub">
          Tune Nebula&apos;s core colors, roundness, font pairing, and control density. Apply
          it to preview across every page in this session, or export the CSS for your project.
        </Text>
      </div>

      <Panel
        surface="elevated"
        title="Start From a Base"
        headerActions={
          <PanelActionGroup
            items={THEME_STARTERS.map((starter, index) => ({
              id: starter.id,
              label: starter.label,
              variant: 'standard',
              rounded:
                index === 0
                  ? 'L'
                  : index === THEME_STARTERS.length - 1
                    ? 'R'
                    : 'Default',
              onClick: () => setConfig(starter.config),
            }))}
          />
        }
      >
        <Input
          size="S"
          label="Theme name"
          value={config.name}
          onChange={(e) => setConfig((prev) => ({...prev, name: e.target.value}))}
          helperText="Used in the exported CSS header and downloaded filename"
        />
      </Panel>

      <Grid columns="auto-fit" minColumn="L" gap={6}>
        <Panel
          surface="elevated"
          title="Tokens & Geometry"
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'reset-session',
                  label: isSessionActive ? 'Clear session theme' : 'Reset defaults',
                  icon: <ArrowPathIcon/>,
                  variant: 'outlined',
                  onClick: handleResetSession,
                },
                {
                  id: 'apply-session',
                  label: 'Apply to session',
                  icon: <CheckIcon/>,
                  variant: 'filled',
                  rounded: 'R',
                  onClick: handleApplyToSession,
                },
              ]}
            />
          }
        >
          <div className="nb-theme-creator__colors-grid">
            {COLOR_FIELDS.map((field) => (
              <ColorHexControl
                key={field.key}
                label={field.label}
                hint={field.hint}
                value={config.colors[field.key]}
                onChange={(hex) => updateColor(field.key, hex)}
              />
            ))}
          </div>

          <Slider
            label="Corner roundness"
            min={0}
            max={24}
            step={1}
            unit="px"
            stops={[0, 4, 10, 16, 24]}
            value={config.roundness}
            onValueChange={(roundness) => setConfig((prev) => ({...prev, roundness}))}
          />

          <SegmentedControl
            label="Font pairing"
            options={FONT_OPTIONS}
            value={config.fontPairing}
            onValueChange={(value) =>
              setConfig((prev) => ({...prev, fontPairing: value as FontPairingId}))
            }
          />

          <SegmentedControl
            label="Control density"
            options={DENSITY_OPTIONS}
            value={config.density}
            onValueChange={(value) =>
              setConfig((prev) => ({...prev, density: value as DensityId}))
            }
          />
        </Panel>

        <div className="nb-demo-col">
          <div
            className="nb-theme-creator__preview-scope"
            style={previewStyle}
          >
            <Panel
              surface="default"
              title="Live Preview"
              cornerRadius={previewScoopRadius}
              headerActions={
                <Button
                  size="S"
                  variant="outlined"
                  rounded="R"
                  leftIcon={<SparklesIcon/>}
                  text={isSessionActive ? 'Session active' : 'Preview only'}
                  onClick={handleApplyToSession}
                />
              }
            >
              <Text component="p" variant="body3">
                Every control inside this hull updates in real time as you edit colors,
                roundness, typography, and density.
              </Text>

              <Input
                size="S"
                label="Vessel callsign"
                value={previewCallsign}
                onChange={(e) => setPreviewCallsign(e.target.value)}
                helperText="Focused ring uses your Primary accent"
                fullWidth
              />

              <Select
                size="S"
                label="Navigation sector"
                variant="standard"
                indicator={<ChevronDownIcon width={16} height={16}/>}
                items={[
                  {label: 'Sector 001 — Sol', value: 'sol'},
                  {label: 'Sector 009 — Vulcan', value: 'vulcan'},
                  {label: 'Sector 402 — Orion', value: 'orion'},
                ]}
                value={previewSector}
                onValueChange={setPreviewSector}
              />

              <Switch
                label="Deflector shields"
                description="Tactile toggle inherits accent & surface tokens"
                checked={previewShields}
                onCheckedChange={setPreviewShields}
              />

              <div className="nb-demo-menu__row">
                <Button size="S" variant="standard" rounded="L" text="Secondary"/>
                <Button size="S" variant="outlined" text="Outlined"/>
                <Button size="S" variant="filled" rounded="R" text="Primary Action"/>
              </div>

              <Panel flat>
                <Text component="span" variant="caption">
                  FLAT SURFACE CARD · {config.roundness}PX RADIUS
                </Text>
                <Text component="p" variant="body4">
                  Nested flat panels use --nb-border-radius-default while outer hulls use
                  --nb-scoop-base-r ({previewScoopRadius}).
                </Text>
              </Panel>

              <Horizon numLines={5} lineThickness={6} distance={5} aria-hidden="true"/>
            </Panel>
          </div>

          <Panel
            surface="elevated"
            title="Export & Apply in Your Project"
            headerActions={
              <SegmentedControl
                options={[
                  {value: 'css', label: 'CSS'},
                  {value: 'json', label: 'JSON'},
                ]}
                value={exportTab}
                onValueChange={(v) => setExportTab(v as 'css' | 'json')}
              />
            }
            footerActions={
              <PanelActionGroup
                items={[
                  {
                    id: 'copy-export',
                    label: `Copy ${exportTab.toUpperCase()}`,
                    icon: <ClipboardDocumentIcon/>,
                    variant: 'outlined',
                    onClick: handleCopyExport,
                  },
                  {
                    id: 'download-css',
                    label: 'Download .css',
                    icon: <ArrowDownTrayIcon/>,
                    variant: 'filled',
                    rounded: 'R',
                    onClick: handleDownloadCss,
                  },
                ]}
              />
            }
          >
            <Text component="p" variant="body4">
              Import the exported file <strong>after</strong>{' '}
              <code>nebula-ds-react-library/style</code> in your app entry point:
            </Text>
            <pre className="nb-theme-creator__code">
              <code>{exportCode}</code>
            </pre>
          </Panel>
        </div>
      </Grid>
    </div>
  );
};
