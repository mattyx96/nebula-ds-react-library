import {CSSProperties} from 'react';
import {Panel} from '../components/panel/Panel.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {tw} from 'nebula-ds-tokens';

type TailwindTokenKeys = keyof ReturnType<typeof tw.generateTailwindCompatibleTheme>;

export const TokensPage = () => {
  return (
    <div className="nb-demo-tokens">
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Design Tokens
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Live CSS custom properties resolved against the active theme and style proposition.
        </Text>
      </div>

      {Object.entries(tw.generateTailwindCompatibleTheme()).map(([containerKey, containerValue]) => (
        <section key={containerKey} className="nb-demo-tokens__group">
          <Text component="h2" variant="header3">
            {containerKey}
          </Text>
          {Object.entries(containerValue).map(([tokenKey, tokenValue]) => (
            <Panel
              className="nb-demo-w-full"
              surface="elevated"
              outline="200"
              key={`${containerKey}-${tokenKey}`}
            >
              <div className="nb-demo-tokens__item">
                <Text component="h3" variant="header6" className="nb-demo-tokens__col">
                  {tokenKey}
                </Text>
                <Text component="p" variant="body4" className="nb-demo-tokens__col">
                  {String(tokenValue)}
                </Text>
                <TokenPreview
                  tokenType={containerKey as TailwindTokenKeys}
                  tokenKey={tokenKey}
                  tokenValue={String(tokenValue)}
                />
              </div>
            </Panel>
          ))}
        </section>
      ))}
    </div>
  );
};

const TokenPreview = (props: {
  tokenType: TailwindTokenKeys;
  tokenKey: string;
  tokenValue: string;
}) => {
  const {tokenType, tokenKey, tokenValue} = props;
  let style: CSSProperties = {};
  let containerStyle: CSSProperties = {
    border: 'solid',
    borderWidth: 'var(--nb-border-1)',
    borderColor: 'var(--nb-background-accent-200)',
  };
  let textStyle: CSSProperties = {};

  switch (tokenType) {
    case 'colors':
      containerStyle = {
        border: '1px solid var(--nb-background-accent-500)',
        padding: '2px',
      };
      style = {backgroundColor: tokenValue};
      break;
    case 'spacing':
      containerStyle = {...containerStyle, padding: tokenValue};
      style = {backgroundColor: 'var(--nb-background-accent-200)'};
      break;
    case 'fontFamily':
      textStyle = {fontFamily: tokenValue};
      break;
    case 'fontWeight':
      textStyle = {fontWeight: tokenValue};
      break;
    case 'lineHeight':
      textStyle = {lineHeight: tokenValue};
      break;
    case 'fontSize':
      textStyle = {fontSize: tokenValue, lineHeight: 1.2};
      break;
    case 'letterSpacing':
      textStyle = {letterSpacing: tokenValue};
      break;
    case 'borderWidth':
    case 'ringWidth':
      containerStyle = {...containerStyle, borderWidth: tokenValue};
      break;
    case 'borderRadius':
      containerStyle = {...containerStyle, borderRadius: tokenValue};
      break;
    case 'opacity':
      style = {opacity: tokenValue, backgroundColor: 'var(--nb-primary-500)'};
      break;
    case 'width':
      style = {
        width: tokenValue,
        maxWidth: '100%',
        backgroundColor: 'var(--nb-background-accent-200)',
      };
      break;
    case 'height':
      style = {
        height: tokenValue,
        maxHeight: '72px',
        backgroundColor: 'var(--nb-background-accent-200)',
      };
      break;
    default:
      style = {};
  }

  return (
    <div className="nb-demo-tokens__preview" style={containerStyle}>
      <div className="nb-demo-tokens__preview-inner" style={style}>
        {tokenType !== 'colors' && (
          <Text component="span" style={textStyle} variant="body4">
            {tokenType === 'letterSpacing' ? 'NEBULA' : tokenKey}
          </Text>
        )}
      </div>
    </div>
  );
};
