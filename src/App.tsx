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
import {ComponentLabPage} from './pages/lab/ComponentLabPage.tsx';
import {LandingConceptPage} from './pages/LandingConceptPage.tsx';
import {AppShellPage} from './pages/AppShellPage.tsx';
import {EvolutionBlogPage} from './pages/EvolutionBlogPage.tsx';
import {Text} from './components/typography/Typography.tsx';
import {useTheme, type StylePreset} from './components/themeProvider/themeContext.ts';
import {useFlash} from './components/flash/flashContext.ts';
import {
  getStyleProposition,
  STYLE_PROPOSITIONS,
} from './styles/restylePropositions.ts';

export type DevPageId =
  | 'lab'
  | 'evolution'
  | 'studio'
  | 'landing'
  | 'appShell'
  | 'tokens'
  | 'typography'
  | 'buttons'
  | 'panels'
  | 'input'
  | 'selectDialog'
  | 'menu'
  | 'horizon'
  | 'flash'
  | 'toast';

const PAGES: Array<{id: DevPageId; label: string}> = [
  {id: 'lab', label: 'Component Lab'},
  {id: 'evolution', label: '2.0 Story'},
  {id: 'studio', label: 'Style Studio'},
  {id: 'landing', label: 'Landing'},
  {id: 'appShell', label: 'App Shell'},
  {id: 'tokens', label: 'Tokens'},
  {id: 'typography', label: 'Typography'},
  {id: 'buttons', label: 'Buttons'},
  {id: 'panels', label: 'Panels'},
  {id: 'input', label: 'Forms'},
  {id: 'selectDialog', label: 'Select / Dialog / Sheet'},
  {id: 'menu', label: 'Menu'},
  {id: 'horizon', label: 'Horizon'},
  {id: 'flash', label: 'Flash'},
  {id: 'toast', label: 'Toast'},
];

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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const {theme, setTheme, stylePreset, setStylePreset} = useTheme();
  const {flash} = useFlash();

  const activeStyle = getStyleProposition(stylePreset);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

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
    <div className="nb-app">
      <div className="nb-app__mobile-trigger">
        <IconButton
          variant="filled"
          size="S"
          rounded="L"
          icon={mobileNavOpen ? <XMarkIcon/> : <Bars3Icon/>}
          aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileNavOpen}
          aria-controls="nb-app-header"
          onClick={() => setMobileNavOpen((prev) => !prev)}
        />
      </div>

      {mobileNavOpen && (
        <div
          className="nb-app__mobile-backdrop"
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <header
        id="nb-app-header"
        className={`nb-app__header ${mobileNavOpen ? 'nb-app__header--open' : ''}`}
      >
        <div className="nb-app__topbar">
          <div className="nb-app__brand">
            <SwatchIcon className="nb-app__brand-icon" aria-hidden="true"/>
            <div>
              <Text component="span" variant="header6">
                Nebula 2.0
              </Text>
              <Text component="span" variant="body4" className="nb-app__brand-sub">
                {activeStyle.name} · {activeStyle.fonts.display} + {activeStyle.fonts.mono}
              </Text>
            </div>
          </div>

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

        <nav className="nb-app__nav" aria-label="Demo pages">
          {PAGES.map((entry) => {
            const active = page === entry.id;
            return (
              <Button
                key={entry.id}
                variant={active ? 'outlined' : 'text'}
                size="S"
                rounded={active ? 'RTop' : 'Default'}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setPage(entry.id);
                  setMobileNavOpen(false);
                }}
                text={entry.label}
              />
            );
          })}
        </nav>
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
        {page === 'landing' && (
          <LandingConceptPage onExplore={() => setPage('lab')}/>
        )}
        {page === 'appShell' && <AppShellPage/>}
        {page === 'buttons' && <Buttons/>}
        {page === 'panels' && <Panels/>}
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
