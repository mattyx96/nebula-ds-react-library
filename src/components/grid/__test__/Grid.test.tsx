import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Grid, GridItem} from '../Grid';
import {
  gridAlignVariants,
  gridJustifyVariants,
  gridMinColumnVariants,
  gridSpaceVariants,
  gridSubgridVariants,
} from '../../../variants/grid';

describe('Grid', () => {
  it('renders container-query wrapper and auto-fit defaults', () => {
    const {container} = render(
      <Grid>
        <GridItem>One</GridItem>
        <GridItem>Two</GridItem>
      </Grid>
    );

    const wrapper = container.querySelector('.nb-grid-container');
    const grid = container.querySelector('.nb-grid');
    expect(wrapper).toBeInTheDocument();
    expect(grid).toHaveClass(
      'nb-grid',
      'nb-grid--cq',
      'nb-grid--auto-fit',
      'nb-grid--gap-6',
      'nb-grid--min-m',
      'nb-grid--align-stretch',
      'nb-grid--justify-stretch'
    );
  });

  it('supports auto-fill and viewport responsive mode without container wrapper', () => {
    const {container} = render(
      <Grid columns="auto-fill" minColumn="S" responsive="viewport" as="section">
        <GridItem as="article">Tile</GridItem>
      </Grid>
    );

    expect(container.querySelector('.nb-grid-container')).not.toBeInTheDocument();
    const grid = container.querySelector('section.nb-grid');
    expect(grid).toHaveClass('nb-grid--vp', 'nb-grid--auto-fill', 'nb-grid--min-s');
    expect(container.querySelector('article.nb-grid__item')).toBeInTheDocument();
  });

  it('applies explicit and responsive column CSS variables and breakpoint classes', () => {
    const {container} = render(
      <Grid columns={{base: 1, sm: 2, md: 4, lg: 6, xl: 12}}>
        <GridItem colSpan={{base: 1, md: 2, lg: 3, xl: 'full'}} rowSpan={2} colStart={1}>
          Cell
        </GridItem>
      </Grid>
    );

    const grid = container.querySelector('.nb-grid') as HTMLElement;
    expect(grid).toHaveClass(
      'nb-grid--sm-cols',
      'nb-grid--md-cols',
      'nb-grid--lg-cols',
      'nb-grid--xl-cols'
    );
    expect(grid.style.getPropertyValue('--nb-grid-cols-base')).toBe('1');
    expect(grid.style.getPropertyValue('--nb-grid-cols-sm')).toBe('2');
    expect(grid.style.getPropertyValue('--nb-grid-cols-md')).toBe('4');
    expect(grid.style.getPropertyValue('--nb-grid-cols-lg')).toBe('6');
    expect(grid.style.getPropertyValue('--nb-grid-cols-xl')).toBe('12');

    const item = container.querySelector('.nb-grid__item') as HTMLElement;
    expect(item).toHaveClass(
      'nb-grid__item--span-base',
      'nb-grid__item--span-md',
      'nb-grid__item--span-lg',
      'nb-grid__item--span-xl-full',
      'nb-grid__item--row-span',
      'nb-grid__item--col-start'
    );
    expect(item.style.getPropertyValue('--nb-grid-span-base')).toBe('1');
    expect(item.style.getPropertyValue('--nb-grid-span-md')).toBe('2');
    expect(item.style.getPropertyValue('--nb-grid-span-lg')).toBe('3');
    expect(item.style.getPropertyValue('--nb-grid-row-span')).toBe('2');
    expect(item.style.getPropertyValue('--nb-grid-col-start')).toBe('1');
  });

  it('applies every spacing token variant for gap, rowGap, columnGap, and padding', () => {
    for (const space of gridSpaceVariants) {
      const {container} = render(
        <Grid gap={space} rowGap={space} columnGap={space} padding={space}>
          <GridItem>Item</GridItem>
        </Grid>
      );
      const grid = container.querySelector('.nb-grid');
      expect(grid).toHaveClass(
        `nb-grid--gap-${space}`,
        `nb-grid--row-gap-${space}`,
        `nb-grid--col-gap-${space}`,
        `nb-grid--pad-${space}`
      );
    }
  });

  it('applies every minColumn, align, justify, and subgrid variant', () => {
    for (const minColumn of gridMinColumnVariants) {
      const {container} = render(<Grid minColumn={minColumn} />);
      expect(container.querySelector('.nb-grid')).toHaveClass(
        `nb-grid--min-${minColumn.toLowerCase()}`
      );
    }

    for (const align of gridAlignVariants) {
      const {container} = render(
        <Grid align={align}>
          <GridItem alignSelf={align} />
        </Grid>
      );
      expect(container.querySelector('.nb-grid')).toHaveClass(`nb-grid--align-${align}`);
      expect(container.querySelector('.nb-grid__item')).toHaveClass(
        `nb-grid__item--align-${align}`
      );
    }

    for (const justify of gridJustifyVariants) {
      const {container} = render(
        <Grid justify={justify}>
          <GridItem justifySelf={justify} />
        </Grid>
      );
      expect(container.querySelector('.nb-grid')).toHaveClass(
        `nb-grid--justify-${justify}`
      );
      expect(container.querySelector('.nb-grid__item')).toHaveClass(
        `nb-grid__item--justify-${justify}`
      );
    }

    for (const subgrid of gridSubgridVariants) {
      const {container} = render(<GridItem subgrid={subgrid} />);
      const item = container.querySelector('.nb-grid__item');
      if (subgrid === 'none') {
        expect(item).not.toHaveClass('nb-grid__item--subgrid-rows');
        expect(item).not.toHaveClass('nb-grid__item--subgrid-cols');
        expect(item).not.toHaveClass('nb-grid__item--subgrid-both');
      } else if (subgrid === 'columns') {
        expect(item).toHaveClass('nb-grid__item--subgrid-cols');
      } else {
        expect(item).toHaveClass(`nb-grid__item--subgrid-${subgrid}`);
      }
    }
  });

  it('applies fullHeight classes on both container wrapper and grid element', () => {
    const {container: defaultContainer} = render(
      <Grid>
        <GridItem>Default</GridItem>
      </Grid>
    );
    expect(defaultContainer.querySelector('.nb-grid-container')).not.toHaveClass(
      'nb-grid-container--full-height'
    );
    expect(defaultContainer.querySelector('.nb-grid')).not.toHaveClass(
      'nb-grid--full-height'
    );

    const {container: fullContainer} = render(
      <Grid fullHeight>
        <GridItem>Stretched</GridItem>
      </Grid>
    );
    expect(fullContainer.querySelector('.nb-grid-container')).toHaveClass(
      'nb-grid-container--full-height'
    );
    expect(fullContainer.querySelector('.nb-grid')).toHaveClass(
      'nb-grid--full-height'
    );

    const {container: viewportContainer} = render(
      <Grid fullHeight responsive="viewport">
        <GridItem>Viewport Stretched</GridItem>
      </Grid>
    );
    expect(viewportContainer.querySelector('.nb-grid-container')).not.toBeInTheDocument();
    expect(viewportContainer.querySelector('.nb-grid')).toHaveClass(
      'nb-grid--full-height'
    );
  });
});
