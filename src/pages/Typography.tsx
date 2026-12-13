import {Text} from '../components/typography/Typography.tsx';
import type {TypographyVariants} from '../variants/typography';

const displaySample = 'Nebula Bridge Console';
const headerSample = 'Orbital Telemetry & LCARS Geometry';
const bodySample =
  'Live long and prosper. Nebula blends 1970s space-age optimism, Bauhaus geometric clarity, and Star Trek LCARS structural grammar. Sci-fi display headlines pair with clean neo-grotesque prose and tabular monospace telemetry.';

const SPECIMENS: Array<{
  variant: NonNullable<TypographyVariants['variant']>;
  component: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
  role: string;
  sample: string;
}> = [
  {variant: 'display1', component: 'h1', role: 'Display 1 — Hero title (fluid 40→72px, lh 1.1)', sample: displaySample},
  {variant: 'display2', component: 'h2', role: 'Display 2 — Secondary hero (fluid 34→60px, lh 1.1)', sample: displaySample},
  {variant: 'header1', component: 'h1', role: 'Header 1 — Page title (fluid 28→48px, lh 1.2)', sample: headerSample},
  {variant: 'header2', component: 'h2', role: 'Header 2 — Section title (fluid 24→36px, lh 1.2)', sample: headerSample},
  {variant: 'header3', component: 'h3', role: 'Header 3 — Subsection (fluid 20→30px, lh 1.3)', sample: headerSample},
  {variant: 'header4', component: 'h4', role: 'Header 4 — Card group (UI sans, fluid 18→24px, lh 1.3)', sample: headerSample},
  {variant: 'header5', component: 'h5', role: 'Header 5 — Panel heading (UI sans, fluid 16→20px, lh 1.4)', sample: headerSample},
  {variant: 'header6', component: 'h6', role: 'Header 6 — Compact heading (UI sans, fluid 15→18px, lh 1.4)', sample: headerSample},
  {variant: 'body1', component: 'p', role: 'Body 1 — Lead copy (16px UI sans, lh 1.58)', sample: bodySample},
  {variant: 'body2', component: 'p', role: 'Body 2 — Default copy (15px UI sans, lh 1.54)', sample: bodySample},
  {variant: 'body3', component: 'p', role: 'Body 3 — Secondary copy (14px UI sans, lh 1.5)', sample: bodySample},
  {variant: 'body4', component: 'p', role: 'Body 4 — Compact metadata (13px UI sans, lh 1.45)', sample: bodySample},
  {variant: 'body5', component: 'p', role: 'Body 5 — Dense telemetry (12px UI sans, lh 1.4)', sample: bodySample},
  {variant: 'button', component: 'span', role: 'Button — Action label (13px UI sans, lh 1.2)', sample: 'Engage warp drive'},
  {variant: 'caption', component: 'span', role: 'Caption — Telemetry micro label (11px mono, lh 1.3)', sample: 'SECTOR 001 · STARDATE 2026.12'},
];

export const TypographyPage = () => {
  return (
    <div className="nb-demo-typography">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Typography Scale
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Repaired fluid clamp() ratios and tight heading line-heights (1.1–1.4 instead of the
          legacy 1.8–2.2). Default Apollo Ceramic pairs Michroma sci-fi display with Instrument Sans
          UI/body and Fragment Mono telemetry; switch presets above to compare Bauhaus &apos;74,
          Gemini Orbital, and Classic.
        </Text>
      </div>

      {SPECIMENS.map((item) => (
        <div key={item.variant} className="nb-demo-typography__row">
          <Text component="span" variant="body4" className="nb-demo-typography__meta">
            {item.variant} · {item.role}
          </Text>
          <Text component={item.component} variant={item.variant}>
            {item.sample}
          </Text>
        </div>
      ))}
    </div>
  );
};
