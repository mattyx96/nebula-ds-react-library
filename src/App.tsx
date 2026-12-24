import {useEffect, useState} from 'react';
import {
  Bars3Icon,
  BoltIcon,
  CheckCircleIcon,
  MoonIcon,
  SunIcon,
  SwatchIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import {Buttons} from './pages/Buttons.tsx';
import {Panels} from './pages/Panels.tsx';
import {GridPage} from './pages/GridPage.tsx';
import {Button} from './components/button/Button.tsx';
import {IconButton} from './components/button/IconButton.tsx';
import {TypographyPage} from './pages/Typography.tsx';
import {HorizonPage} from './pages/HorizonPage.tsx';
import {TokensPage} from './pages/Tokens.tsx';
import {MenuPage} from './pages/Menu.tsx';
import {FlashPage} from './pages/Flash.tsx';
import {SelectDialogPage} from './pages/SelectDialog.tsx';
import {InputPage} from './pages/InputPage.tsx';
import {ToastPage} from './pages/Toast.tsx';
import {StyleStudioPage} from './pages/StyleStudioPage.tsx';
import {ThemeCreatorPage} from './pages/ThemeCreatorPage.tsx';
import {ComponentLabPage} from './pages/lab/ComponentLabPage.tsx';
import {LandingConceptPage} from './pages/LandingConceptPage.tsx';
import {AppShellPage} from './pages/AppShellPage.tsx';
import {TodoAppPage} from './pages/TodoAppPage.tsx';
import {ExpenseTrackerPage} from './pages/ExpenseTrackerPage.tsx';
import {NotesAppPage} from './pages/NotesAppPage.tsx';
import {OpsDashboardPage} from './pages/OpsDashboardPage.tsx';
import {MissionBriefPage} from './pages/MissionBriefPage.tsx';
import {EvolutionBlogPage} from './pages/EvolutionBlogPage.tsx';
import {Text} from './components/typography/Typography.tsx';
import {useTheme, type StylePreset} from './components/themeProvider/themeContext.ts';
import {useFlash} from './components/flash/flashContext.ts';
import {
  getStyleProposition,
  STYLE_PROPOSITIONS,
} from './styles/restylePropositions.ts';
import {
  applyCustomTheme,
  loadCustomThemeFromSession,
  type CustomThemeConfig,
} from './styles/customTheme.ts';

export type DevPageId =
  | 'lab'
  | 'evolution'
  | 'studio'
  | 'themeCreator'
  | 'landing'
  | 'appShell'
  | 'todoApp'
  | 'expenseTracker'
  | 'notesApp'
  | 'opsDashboard'
  | 'missionBrief'
  | 'tokens'
  | 'typography'
  | 'buttons'
  | 'panels'
  | 'grid'
  | 'input'
  | 'selectDialog'
  | 'menu'
  | 'horizon'
  | 'flash'
  | 'toast';

const APP_EXAMPLE_PAGES: Array<{id: DevPageId; label: string}> = [
  {id: 'appShell', label: 'App Shell'},
  {id: 'todoApp', label: 'Mission Tasks (Todo)'},
  {id: 'expenseTracker', label: 'Crew Budget'},
  {id: 'notesApp', label: 'Subspace Notes'},
  {id: 'opsDashboard', label: 'Ops Dashboard (Scroll)'},
  {id: 'missionBrief', label: 'Mission Brief (Scroll)'},
];

const SHOWCASE_PAGES: Array<{id: DevPageId; label: string}> = [
  {id: 'lab', label: 'Component Lab'},
  {id: 'evolution', label: '2.0 Story'},
  {id: 'studio', label: 'Style Studio'},
  {id: 'themeCreator', label: 'Theme Creator'},
  {id: 'landing', label: 'Landing'},
  {id: 'tokens', label: 'Tokens'},
  {id: 'typography', label: 'Typography'},
  {id: 'buttons', label: 'Buttons'},
  {id: 'panels', label: 'Panels'},
  {id: 'grid', label: 'Grid'},
  {id: 'input', label: 'Forms'},
  {id: 'selectDialog', label: 'Select / Dialog / Sheet'},
  {id: 'menu', label: 'Menu'},
  {id: 'horizon', label: 'Horizon'},
  {id: 'flash', label: 'Flash'},
  {id: 'toast', label: 'Toast'},
];

const PAGES = [...APP_EXAMPLE_PAGES, ...SHOWCASE_PAGES];

const VIEWPORT_PAGES = new Set<DevPageId>([
  'appShell',
  'todoApp',
  'expenseTracker',
  'notesApp',
]);

const isValidPage = (value: string | null): value is DevPageId =>
  PAGES.some((entry) => entry.id === value);

const isValidStyle = (value: string | null): value is StylePreset =>
  STYLE_PROPOSITIONS.some((entry) => entry.id === value);

const readInitialPage = (): DevPageId => {
  const param = new URLSearchParams(window.location.search).get('page');
  return isValidPage(param) ? param : 'lab';
};

export default function App() {
  const [page, setPage] = useState<DevPageId>(readInitialPage);
  const [navOpen, setNavOpen] = useState(false);
  const [customTheme, setCustomTheme] = useState<CustomThemeConfig | null>(() =>
    loadCustomThemeFromSession()
  );
  const {theme, setTheme, stylePreset, setStylePreset} = useTheme();
  const {flash} = useFlash();

  useEffect(() => {
    const saved = loadCustomThemeFromSession();
    if (saved) {
      applyCustomTheme(saved);
    }
  }, []);

  const activeStyle = getStyleProposition(stylePreset);
  const activePageLabel = PAGES.find((entry) => entry.id === page)?.label ?? 'Nebula 2.0';

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navOpen]);

  // Reflect initial `?theme=...` and `?style=...` query params on mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get('theme');
    if (themeParam === 'dark' || themeParam === 'light') {
      setTheme(themeParam);
    }
    const styleParam = params.get('style');
    if (styleParam === 'current') {
      setStylePreset('classic');
    } else if (isValidStyle(styleParam)) {
      setStylePreset(styleParam);
    }
  }, [setTheme, setStylePreset]);

  // Keep URL query params synced for effortless reload / direct sharing.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('page', page);
    params.set('style', stylePreset);
    params.set('theme', theme);
    window.history.replaceState(null, '', `?${params.toString()}`);
  }, [page, stylePreset, theme]);

  return (
    <div className={VIEWPORT_PAGES.has(page) ? 'nb-app nb-app--viewport' : 'nb-app'}>
      {navOpen && (
        <div
          className="nb-app__sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setNavOpen(false)}
        />
      )}

      <aside
        id="nb-app-sidebar"
        className={`nb-app__sidebar ${navOpen ? 'nb-app__sidebar--open' : ''}`}
        aria-label="Navigation menu"
        aria-hidden={!navOpen}
      >
        <div className="nb-app__sidebar-header">
          <div className="nb-app__brand">
            <SwatchIcon className="nb-app__brand-icon" aria-hidden="true"/>
            <div>
              <Text component="span" variant="header6">
                Nebula 2.0
              </Text>
              <Text component="span" variant="caption" className="nb-app__brand-sub">
                {activePageLabel}
              </Text>
            </div>
          </div>
          <IconButton
            variant="outlined"
            size="S"
            rounded="R"
            icon={<XMarkIcon/>}
            aria-label="Close navigation menu"
            onClick={() => setNavOpen(false)}
          />
        </div>

        <div className="nb-app__sidebar-section">
          <Text component="span" variant="caption" className="nb-app__sidebar-label">
            APP EXAMPLES
          </Text>
          <nav className="nb-app__nav" aria-label="App examples">
            {APP_EXAMPLE_PAGES.map((entry) => {
              const active = page === entry.id;
              return (
                <Button
                  key={entry.id}
                  variant={active ? 'outlined' : 'text'}
                  size="S"
                  rounded={active ? 'R' : 'Default'}
                  className="nb-app__nav-item"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setPage(entry.id);
                    setNavOpen(false);
                  }}
                  text={entry.label}
                />
              );
            })}
          </nav>
        </div>

        <div className="nb-app__sidebar-section">
          <Text component="span" variant="caption" className="nb-app__sidebar-label">
            DESIGN SYSTEM
          </Text>
          <nav className="nb-app__nav" aria-label="Design system pages">
            {SHOWCASE_PAGES.map((entry) => {
              const active = page === entry.id;
              return (
                <Button
                  key={entry.id}
                  variant={active ? 'outlined' : 'text'}
                  size="S"
                  rounded={active ? 'R' : 'Default'}
                  className="nb-app__nav-item"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setPage(entry.id);
                    setNavOpen(false);
                  }}
                  text={entry.label}
                />
              );
            })}
          </nav>
        </div>

        <div className="nb-app__sidebar-section">
          <Text component="span" variant="caption" className="nb-app__sidebar-label">
            STYLE PRESET
          </Text>
          <div className="nb-app__style-switcher" role="group" aria-label="Style preset">
            {STYLE_PROPOSITIONS.map((prop, index) => {
              const selected = prop.id === stylePreset;
              const rounded =
                index === 0
                  ? 'L'
                  : index === STYLE_PROPOSITIONS.length - 1
                    ? 'R'
                    : 'Default';
              return (
                <Button
                  key={prop.id}
                  variant={selected ? 'filled' : 'standard'}
                  size="S"
                  rounded={rounded}
                  aria-pressed={selected}
                  onClick={() => setStylePreset(prop.id)}
                  text={prop.shortLabel}
                />
              );
            })}
          </div>
        </div>

        <div className="nb-app__sidebar-section">
          <Text component="span" variant="caption" className="nb-app__sidebar-label">
            THEME &amp; FLASH
          </Text>
          <div className="nb-app__utilities">
            <Button
              variant="outlined"
              size="S"
              rounded="L"
              leftIcon={theme === 'light' ? <MoonIcon/> : <SunIcon/>}
              text={theme === 'light' ? 'Dark' : 'Light'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            />
            <Button
              variant="standard"
              size="S"
              rounded="Default"
              leftIcon={<BoltIcon/>}
              text="Error"
              onClick={() => flash('error')}
            />
            <Button
              variant="standard"
              size="S"
              rounded="R"
              leftIcon={<CheckCircleIcon/>}
              text="OK"
              onClick={() => flash('success')}
            />
          </div>
        </div>
      </aside>

      <header className="nb-app__header">
        <div className="nb-app__topbar">
          <div className="nb-app__brand-group">
            <IconButton
              variant="outlined"
              size="S"
              rounded="L"
              icon={navOpen ? <XMarkIcon/> : <Bars3Icon/>}
              aria-label={navOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={navOpen}
              aria-controls="nb-app-sidebar"
              onClick={() => setNavOpen((prev) => !prev)}
            />
            <div className="nb-app__brand">
              <SwatchIcon className="nb-app__brand-icon" aria-hidden="true"/>
              <div>
                <Text component="span" variant="header6">
                  Nebula 2.0 · {activePageLabel}
                </Text>
                <Text component="span" variant="body4" className="nb-app__brand-sub">
                  {customTheme
                    ? `Custom: ${customTheme.name}`
                    : `${activeStyle.name} · ${activeStyle.fonts.display} + ${activeStyle.fonts.mono}`}
                </Text>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="nb-app__main">
        {page === 'lab' && <ComponentLabPage/>}
        {page === 'evolution' && <EvolutionBlogPage onNavigate={setPage}/>}
        {page === 'studio' && (
          <StyleStudioPage
            activeStyleId={stylePreset}
            onSelectStyle={setStylePreset}
            onNavigate={setPage}
          />
        )}
        {page === 'themeCreator' && (
          <ThemeCreatorPage onSessionThemeChange={setCustomTheme}/>
        )}
        {page === 'landing' && (
          <LandingConceptPage
            onExplore={() => setPage('lab')}
            onNavigate={setPage}
          />
        )}
        {page === 'appShell' && <AppShellPage/>}
        {page === 'todoApp' && <TodoAppPage/>}
        {page === 'expenseTracker' && <ExpenseTrackerPage/>}
        {page === 'notesApp' && <NotesAppPage/>}
        {page === 'opsDashboard' && <OpsDashboardPage/>}
        {page === 'missionBrief' && <MissionBriefPage/>}
        {page === 'buttons' && <Buttons/>}
        {page === 'panels' && <Panels/>}
        {page === 'grid' && <GridPage/>}
        {page === 'typography' && <TypographyPage/>}
        {page === 'horizon' && <HorizonPage/>}
        {page === 'tokens' && <TokensPage/>}
        {page === 'menu' && <MenuPage/>}
        {page === 'selectDialog' && <SelectDialogPage/>}
        {page === 'input' && <InputPage/>}
        {page === 'flash' && <FlashPage/>}
        {page === 'toast' && <ToastPage/>}
      </main>
    </div>
  );
}
