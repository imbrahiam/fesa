import { SymbolView } from 'expo-symbols';
import light from 'expo-symbols/androidWeights/light';
import type { ComponentProps } from 'react';
import { type ThemeColor, useTheme } from '@/core/theme';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

export type IconName = Extract<SymbolName, { ios?: unknown; android?: unknown }>;

type Props = {
  readonly name: IconName;
  readonly size?: number;
  readonly tone?: ThemeColor;
};

/**
 * A system symbol: SF Symbols on iOS, Material Symbols on Android. Always the fine weight, so an
 * icon never reads louder than the text beside it (`DESIGN.md`, Icons). Decorative: the control
 * that holds it carries the label.
 */
export function Icon({ name, size = 20, tone = 'foreground' }: Props) {
  const { colors } = useTheme();
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={colors[tone]}
      weight={{ ios: 'regular', android: light }}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    />
  );
}
