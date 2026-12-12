import {Panel} from '../components/panel/Panel.tsx';
import {Button} from '../components/button/Button.tsx';
import {panelOutlineVariants, panelRoundVariants} from '../variants/panel';
import {Text} from '../components/typography/Typography.tsx';

export const Panels = () => {
  const actions = (
    <div className="nb-demo-actions">
      <Button className="nb-demo-w-full nb-demo-span-3" size="S" variant="standard" text="Cancel"/>
      <Button className="nb-demo-w-full nb-demo-span-2" rounded="R" size="S" variant="filled" text="Confirm"/>
    </div>
  );

  return (
    <div className="nb-demo-panels">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Panels
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          All outline strengths (50, 200, 500, 700) × bottom-left LCARS corner radii (no, xs, lg),
          with repaired safe inner padding so text never clips on <code>round=&quot;lg&quot;</code>.
        </Text>
      </div>

      {panelRoundVariants.map((round) => (
        <section key={round} className="nb-demo-panels__group">
          <Text component="h2" variant="header3" className="nb-demo-panels__group-title">
            Round: {round}
          </Text>
          <div className="nb-demo-panels__grid">
            {panelOutlineVariants.map((outline) => (
              <Panel
                key={`${round}-${outline}`}
                className="nb-demo-panels__panel"
                round={round}
                outline={outline}
                renderTitle={
                  <Text component="h3" variant="header6">
                    round={round} · outline={outline}
                  </Text>
                }
                renderActions={actions}
              >
                <Text component="p" variant="body3">
                  Structured content module inside a Nebula Panel. Notice how bottom-left padding
                  scales with the LCARS corner sweep so copy stays cleanly inside the border.
                </Text>
              </Panel>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
