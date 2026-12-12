import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BookOpenIcon,
  CodeBracketIcon,
  CubeIcon,
} from '@heroicons/react/24/solid';
import {ScoopActionGroup, ScoopedPanel} from '../components/scoopedPanel/ScoopedPanel.tsx';
import {Button} from '../components/button/Button.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {Horizon} from '../components/horizon/Horizon.tsx';
import {useTheme} from '../components/themeProvider/themeContext.ts';
import {useToast} from '../components/toast/toastContext.ts';

type LandingConceptPageProps = {
  onExplore: () => void;
};

/**
 * Nebula 2.0 landing concept built with the sculpted `ScoopedPanel` and
 * `Horizon` in orbital mode.
 */
export const LandingConceptPage = ({onExplore}: LandingConceptPageProps) => {
  const {theme, setTheme} = useTheme();
  const toast = useToast();

  return (
    <div className="nb-landing">
      <ScoopedPanel
        tabTitle={<Text component="span" variant="header5">Welcome</Text>}
        badge="NEBULA 2.0"
        headerActions={
          <ScoopActionGroup
            items={[
              {
                id: 'theme',
                label: theme === 'light' ? 'Dark' : 'Light',
                onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
              },
              {
                id: 'github',
                label: 'GitHub',
                icon: <CodeBracketIcon/>,
                variant: 'outlined',
                onClick: () =>
                  toast.info({
                    title: 'GitHub repository',
                    description: 'https://github.com/mattyx96/nebula-ds-react-library',
                  }),
              },
            ]}
          />
        }
        leftSideActions={
          <ScoopActionGroup
            orientation="vertical"
            items={[
              {
                id: 'explore',
                label: 'Explore components',
                icon: <CubeIcon/>,
                iconOnly: true,
                variant: 'filled',
                rounded: 'L',
                onClick: onExplore,
              },
              {
                id: 'docs',
                label: 'Documentation',
                icon: <BookOpenIcon/>,
                iconOnly: true,
                rounded: 'L',
                onClick: () =>
                  toast.info({
                    title: 'Storybook docs',
                    description: 'https://nebula-ds-react-library.irongalaxy.space',
                  }),
              },
              {
                id: 'source',
                label: 'Source repository',
                icon: <CodeBracketIcon/>,
                iconOnly: true,
                rounded: 'L',
                onClick: () =>
                  toast.info({
                    title: 'GitHub repository',
                    description: 'https://github.com/mattyx96/nebula-ds-react-library',
                  }),
              },
            ]}
          />
        }
        footerActions={
          <Button
            variant="outlined"
            size="S"
            rounded="R"
            text="irongalaxy.space"
            rightIcon={<ArrowTopRightOnSquareIcon/>}
            onClick={() =>
              toast.info({
                title: 'IronGalaxy',
                description: 'Live landing: https://nebula.irongalaxy.space',
              })
            }
          />
        }
      >
        <div className="nb-landing__hero">
          <Text component="span" variant="caption" className="nb-studio__badge">
            IRONGALAXY · RETRO-FUTURISTIC DESIGN SYSTEM
          </Text>
          <Text component="h2" variant="display2">
            Nebula Design System 2.0
          </Text>
          <Text component="p" variant="body1" className="nb-landing__subtitle">
            1970s space-age optimism, Bauhaus geometric discipline, and Star Trek&apos;s LCARS
            grammar — now unified in Apollo Ceramic with sculpted SVG hulls, tactile hardware
            controls, and frosted atmospheric overlays.
          </Text>
          <div className="nb-landing__cta">
            <a
              href="https://github.com/mattyx96/nebula-ds-react-library"
              target="_blank"
              rel="noreferrer"
            >
              <Button
                variant="outlined"
                size="M"
                rounded="L"
                leftIcon={<CodeBracketIcon/>}
                text="GitHub"
              />
            </a>
            <Button
              variant="filled"
              size="M"
              rounded="R"
              rightIcon={<ArrowRightIcon/>}
              text="Explore Components"
              onClick={onExplore}
            />
          </div>
        </div>
      </ScoopedPanel>

      <Horizon
        mode="orbital"
        curvature={42}
        numLines={14}
        lineThickness={10}
        height={180}
        aria-hidden="true"
      />
    </div>
  );
};
