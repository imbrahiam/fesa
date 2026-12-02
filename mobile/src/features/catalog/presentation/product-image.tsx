import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { radius, useTheme } from '@/core/theme';

type Props = {
  readonly uri: string | null;
  /** Omit where the product name is already read beside the photo. */
  readonly label?: string;
  /** Side in points; omit to fill the width as a square. */
  readonly size?: number;
};

/** Product photos are drawn for white, so they sit on a white plate in both themes. */
export function ProductImage({ uri, label, size }: Props) {
  const { colors } = useTheme();
  const corner = size !== undefined && size < 96 ? radius.lg : radius.xxl;
  return (
    <View
      style={[
        styles.plate,
        size === undefined ? styles.fill : { width: size, height: size },
        { borderRadius: corner, backgroundColor: colors.plate, borderColor: colors.border },
      ]}
    >
      {uri ? (
        <Image
          source={uri}
          style={styles.image}
          contentFit="contain"
          transition={200}
          accessible={label !== undefined}
          {...(label === undefined ? {} : { accessibilityLabel: label })}
        />
      ) : (
        <Icon name={{ ios: 'photo', android: 'image' }} tone="mutedForeground" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plate: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: { width: '100%', aspectRatio: 1 },
  image: { width: '86%', height: '86%' },
});
