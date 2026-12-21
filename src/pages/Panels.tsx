import {Button} from '../components/button/Button.tsx';
import {Grid, GridItem} from '../components/grid/Grid.tsx';
import {Panel} from '../components/panel/Panel.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {panelOutlineVariants, panelSurfaceVariants} from '../variants/panel';

const cardActions = (
  <Grid columns={5} gap={4} align="center">
    <GridItem colSpan={3}>
      <Button className="nb-demo-w-full" size="S" variant="standard" text="Cancel"/>
    </GridItem>
    <GridItem colSpan={2}>
      <Button className="nb-demo-w-full" rounded="R" size="S" variant="filled" text="Confirm"/>
    </GridItem>
  </Grid>
);

export const Panels = () => {
  return (
    <div className="nb-demo-col">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Panels
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Uniform-radius surface containers for managing component hierarchy across{' '}
          <code>default</code>, <code>subtle</code>, and <code>elevated</code> background layers.
        </Text>
      </div>

      {panelSurfaceVariants.map((surface) => (
        <section key={surface} className="nb-demo-buttons__section">
          <Text component="h2" variant="header5" className="nb-demo-buttons__title">
            surface=&quot;{surface}&quot;
          </Text>
          <div className="nb-demo-row--lg">
            {panelOutlineVariants.map((outline) => (
              <Panel
                key={`${surface}-${outline}`}
                surface={surface}
                outline={outline}
                renderTitle={
                  <Text component="h3" variant="header6">
                    surface={surface} · outline={outline}
                  </Text>
                }
                renderActions={cardActions}
              >
                <Text component="p" variant="body3">
                  Clean uniform corners and contrasting surface tones for nested hierarchy.
                </Text>
              </Panel>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
