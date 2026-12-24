import {
  Bars3Icon,
  MoonIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  SunIcon,
} from '@heroicons/react/24/solid';
import {
  Button,
  Grid,
  Horizon,
  IconButton,
  Panel,
  PanelActionGroup,
  Sheet,
  Text,
  useSound,
  useTheme,
  useToast,
} from '../../index';

const SECTION_LINKS = [
  {value: 'overview', label: 'Overview', text: 'Overview'},
  {value: 'architecture', label: 'Architecture', text: 'Architecture'},
  {value: 'specs', label: 'Specs', text: 'Specs'},
  {value: 'launch', label: 'Launch', text: 'Launch'},
];

const PILLARS = [
  {
    id: 'hulls',
    title: 'Modular Hulls',
    body: 'Seamless curved composite shells with uniform compass radii and zero-seam bay clearances.',
  },
  {
    id: 'tactile',
    title: 'Tactile Hardware',
    body: 'Flush toggle bays, detent rockers, and understated clean-room audio feedback built for focus.',
  },
  {
    id: 'telemetry',
    title: 'Telemetry Grammar',
    body: 'High-contrast monospace readouts paired with neutral matte surfaces and single-point safety orange.',
  },
];

/**
 * Long-form document-scrolling content/marketing example:
 * - Flows naturally down the page (no viewport-locked Panel).
 * - Sticky top navbar with divider and mobile burger Sheet.
 * - Scooped Panels for every titled/action-bearing section.
 */
export const MissionBriefExample = () => {
  const {theme, setTheme} = useTheme();
  const sound = useSound();
  const toast = useToast();

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--nb-background-primary)',
        position: 'relative',
      }}
    >
      <Horizon mode="orbital" backdrop />

      {/* Top Navbar with divider + mobile burger Sheet */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--nb-4)',
          padding: 'var(--nb-4) var(--nb-5)',
          backgroundColor: 'var(--nb-paper-background-primary)',
          borderBottom: 'var(--nb-border-0-5) solid var(--nb-background-accent-200)',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 'var(--nb-4)'}}>
          <Sheet
            items={SECTION_LINKS}
            iconOnly
            icon={<Bars3Icon aria-hidden="true" />}
            variant="standard"
            size="S"
            triggerAriaLabel="Open brief menu"
            title="Mission Brief"
            description="Jump to a section"
            onSelect={(value) => {
              const target = document.getElementById(`brief-${value}`);
              target?.scrollIntoView({behavior: 'smooth'});
            }}
          />
          <Text component="span" variant="header5">
            HELIOS // BRIEF
          </Text>
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: 'var(--nb-2)'}}>
          <IconButton
            size="S"
            variant="standard"
            rounded="L"
            icon={
              sound.enabled ? (
                <SpeakerWaveIcon aria-hidden="true" />
              ) : (
                <SpeakerXMarkIcon aria-hidden="true" />
              )
            }
            tooltip={sound.enabled ? 'Mute hardware audio' : 'Enable hardware audio'}
            onClick={() => sound.setEnabled(!sound.enabled)}
          />
          <IconButton
            size="S"
            variant="standard"
            rounded="R"
            icon={
              theme === 'dark' ? (
                <SunIcon aria-hidden="true" />
              ) : (
                <MoonIcon aria-hidden="true" />
              )
            }
            tooltip={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          />
        </div>
      </header>

      {/* Flowing editorial document */}
      <main
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '1040px',
          margin: '0 auto',
          padding: 'var(--nb-8) var(--nb-5)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--nb-8)',
        }}
      >
        <section id="brief-overview">
          <Panel
            surface="elevated"
            title="Clean-Room NASA-Punk Minimalism"
            footerActions={
              <PanelActionGroup
                items={[
                  {
                    id: 'specs',
                    label: 'Read Specs',
                    variant: 'standard',
                    onClick: () =>
                      document
                        .getElementById('brief-specs')
                        ?.scrollIntoView({behavior: 'smooth'}),
                  },
                  {
                    id: 'launch',
                    label: 'Initiate Briefing',
                    variant: 'filled',
                    onClick: () =>
                      toast.success({
                        title: 'Briefing locked',
                        description: 'Sequence queued for orbital window.',
                      }),
                  },
                ]}
              />
            }
          >
            <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)'}}>
              <Text component="h1" variant="display2">
                Built for calm, high-clarity operations.
              </Text>
              <Text component="p" variant="body2">
                Matte ceramic surfaces, disciplined neutral contrast, and safety-orange
                reserved strictly for the single action that matters most.
              </Text>
            </div>
          </Panel>
        </section>

        <section id="brief-architecture" style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)'}}>
          <Text component="h2" variant="header3">
            System Architecture
          </Text>
          <Grid columns={{base: 1, md: 3}} gap={5}>
            {PILLARS.map((pillar) => (
              <Panel key={pillar.id} surface="default" title={pillar.title}>
                <Text component="p" variant="body3">
                  {pillar.body}
                </Text>
              </Panel>
            ))}
          </Grid>
        </section>

        <section id="brief-specs">
          <Panel surface="default" title="Technical Specifications">
            <Grid columns={{base: 1, sm: 2}} gap={4}>
              {[
                {label: 'Display Voice', value: 'Michroma'},
                {label: 'Body Voice', value: 'Instrument Sans'},
                {label: 'Telemetry Voice', value: 'Fragment Mono'},
                {label: 'Audio Engine', value: 'Opt-in Web Audio API'},
                {label: 'Hull Geometry', value: 'Unified SVG compass arcs'},
                {label: 'Accent Policy', value: 'Primary actions only'},
              ].map((spec) => (
                <Panel key={spec.label} flat surface="subtle" outline="200">
                  <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--nb-1)'}}>
                    <Text component="span" variant="caption">
                      {spec.label}
                    </Text>
                    <Text component="span" variant="header6">
                      {spec.value}
                    </Text>
                  </div>
                </Panel>
              ))}
            </Grid>
          </Panel>
        </section>

        <section
          id="brief-launch"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--nb-4)',
            paddingTop: 'var(--nb-5)',
            borderTop: 'var(--nb-border-0-5) solid var(--nb-background-accent-200)',
          }}
        >
          <Text component="span" variant="caption">
            NEBULA // CLEAN-ROOM MISSION BRIEF
          </Text>
          <Button
            variant="standard"
            size="S"
            rounded="R"
            text="Back to top"
            tooltip="Scroll smoothly to the top"
            onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
          />
        </section>
      </main>
    </div>
  );
};
