import { StyleSheet, View } from 'react-native';
import { radius, type ThemeColor, useTheme } from '@/core/theme';
import { Icon, type IconName } from './icon';

const tones = {
  neutral: { wash: 'secondary', glyph: 'mutedForeground' },
  primary: { wash: 'primarySoft', glyph: 'primarySoftForeground' },
  success: { wash: 'successSoft', glyph: 'success' },
  warning: { wash: 'warningSoft', glyph: 'warning' },
} as const satisfies Record<string, { wash: ThemeColor; glyph: ThemeColor }>;

type Props = {
  readonly name: IconName;
  readonly tone?: keyof typeof tones;
  readonly size?: 'md' | 'lg';
};

/** The only place a coloured icon lives: on a soft wash of its own hue. */
export function IconTile({ name, tone = 'neutral', size = 'md' }: Props) {
  const { colors } = useTheme();
  const { wash, glyph } = tones[tone];
  const box = size === 'lg' ? 56 : 40;
  return (
    <View
      style={[
        styles.tile,
        {
          width: box,
          height: box,
          borderRadius: size === 'lg' ? radius.xxl : radius.lg,
          backgroundColor: colors[wash],
        },
      ]}
    >
      <Icon name={name} size={size === 'lg' ? 26 : 20} tone={glyph} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
