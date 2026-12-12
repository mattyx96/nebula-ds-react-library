import {ArrowRightIcon, PlusIcon, SparklesIcon} from '@heroicons/react/24/solid';
import {
  buttonRoundedVariants,
  buttonSizeVariants,
  buttonVariantVariants,
} from '../variants/button';
import {Button} from '../components/button/Button.tsx';
import {IconButton} from '../components/button/IconButton.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {Panel} from '../components/panel/Panel.tsx';

export const Buttons = () => {
  return (
    <div className="nb-demo-matrix">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Buttons & IconButtons
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Size-scaled typography (S 12px / M 14px / L 16px), streamlined LCARS rounded vocabulary
          (<code>Default</code>, <code>R</code>, <code>L</code>), and matched optical IconButton
          compensation. Rule: one <code>filled</code> primary action per view or panel.
        </Text>
      </div>

      <Panel
        surface="elevated"
        outline="200"
        renderTitle={<Text component="h2" variant="header5">Hierarchy & Pairing (On-System)</Text>}
      >
        <div className="nb-demo-buttons__row">
          <Button variant="text" size="M" text="Skip"/>
          <Button variant="standard" size="M" text="Cancel"/>
          <Button variant="outlined" size="M" text="Preview"/>
          <Button variant="filled" size="M" rounded="R" rightIcon={<ArrowRightIcon/>} text="Launch"/>
          <Button variant="filled" size="M" rounded="R" disabled text="Disabled"/>
        </div>
      </Panel>

      {buttonVariantVariants.map((variant) => (
        <section key={variant} className="nb-demo-buttons__section">
          <Text component="h2" variant="header3" className="nb-demo-buttons__title">
            {variant.charAt(0).toUpperCase() + variant.slice(1)}
          </Text>

          <div className="nb-demo-matrix">
            {buttonSizeVariants.map((size) => (
              <div key={`${variant}-${size}`} className="nb-demo-matrix__group">
                <Text component="span" variant="body4" className="nb-demo-matrix__label">
                  Size {size} — Text buttons
                </Text>
                <div className="nb-demo-buttons__row">
                  {buttonRoundedVariants.map((round) => (
                    <Button
                      key={`${variant}-${size}-${round}`}
                      text={`${round}`}
                      variant={variant}
                      size={size}
                      rounded={round}
                      leftIcon={<PlusIcon/>}
                    />
                  ))}
                </div>
                <Text component="span" variant="body4" className="nb-demo-matrix__label">
                  Size {size} — Icon buttons
                </Text>
                <div className="nb-demo-buttons__row">
                  {buttonRoundedVariants.map((round) => (
                    <IconButton
                      key={`${variant}-${size}-${round}-icon`}
                      variant={variant}
                      size={size}
                      rounded={round}
                      icon={<SparklesIcon/>}
                      aria-label={`${variant} ${size} ${round}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
