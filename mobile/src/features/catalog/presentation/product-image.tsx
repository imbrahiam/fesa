import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { radius, useTheme } from '@/core/theme';
import { productFrame } from '../domain/product-frame';

type Props = {
  readonly uri: string | null;
  /** Omit where the product name is already read beside the photo. */
  readonly label?: string;
  /** Side in points; omit to fill the width. */
  readonly size?: number;
  /** Width over height when filling the width. */
  readonly aspectRatio?: number;
};

/**
 * Product photos are shot on white. They sit on the theme's plate and are multiplied onto it, so
 * the white takes the plate's colour (white in light mode, a soft grey in dark mode) while dark
 * products keep their contrast. No outline: the plate is the edge.
 */
export function ProductImage({ uri, label, size, aspectRatio = 1 }: Props) {
  const { colors } = useTheme();
  // A photo that cannot be loaded (no network, bucket unreachable) falls back to the same icon as
  // a product without one, instead of leaving an empty plate.
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const corner = size !== undefined && size < 96 ? radius.lg : radius.xxl;
  return (
    <View
      style={[
        styles.plate,
        size === undefined ? { width: '100%', aspectRatio } : { width: size, height: size },
        { borderRadius: corner, backgroundColor: colors.plate },
      ]}
    >
      {uri && uri !== failedUri ? (
        <Image
          source={uri}
          style={[styles.image, productFrame(uri, size === undefined ? aspectRatio : 1)]}
          contentFit="contain"
          transition={200}
          onError={() => setFailedUri(uri)}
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
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Keeps the blend inside the plate, so it never reaches the page behind it.
    isolation: 'isolate',
  },
  image: { mixBlendMode: 'multiply' },
});
