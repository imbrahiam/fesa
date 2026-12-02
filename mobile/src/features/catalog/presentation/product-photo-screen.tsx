import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { spacing, touchTarget, useTheme } from '@/core/theme';
import { m } from '@/paraglide/messages';
import { catalogQueries } from '../data/catalog.queries';

const maxZoom = 4;
const doubleTapZoom = 2.5;

/**
 * The product photo alone, full screen. The stage is the photo's own ground (the theme's plate, with
 * the photo multiplied onto it), so the product floats with no frame. Pinch to zoom, drag while
 * zoomed, double tap to zoom in or back out; letting go below the original size springs back.
 */
export function ProductPhotoScreen({ productId }: { readonly productId: number }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const product = useQuery(catalogQueries.product(productId, queryClient));

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const offset = useSharedValue({ x: 0, y: 0 });
  const savedOffset = useSharedValue({ x: 0, y: 0 });

  const pinch = usePinchGesture({
    onUpdate: (event) => {
      scale.value = Math.min(maxZoom, Math.max(0.8, savedScale.value * event.scale));
    },
    onDeactivate: () => {
      if (scale.value < 1) {
        scale.value = withTiming(1);
        offset.value = withTiming({ x: 0, y: 0 });
        savedOffset.value = { x: 0, y: 0 };
      }
      savedScale.value = Math.max(1, scale.value);
    },
  });
  const pan = usePanGesture({
    averageTouches: true,
    onUpdate: (event) => {
      if (savedScale.value <= 1) return;
      offset.value = {
        x: savedOffset.value.x + event.translationX,
        y: savedOffset.value.y + event.translationY,
      };
    },
    onDeactivate: () => {
      savedOffset.value = offset.value;
    },
  });
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onDeactivate: () => {
      const next = savedScale.value > 1 ? 1 : doubleTapZoom;
      scale.value = withTiming(next);
      savedScale.value = next;
      offset.value = withTiming({ x: 0, y: 0 });
      savedOffset.value = { x: 0, y: 0 };
    },
  });
  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const photoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: offset.value.x },
      { translateY: offset.value.y },
      { scale: scale.value },
    ],
  }));

  const uri = product.data?.imageUrl ?? null;
  return (
    <GestureHandlerRootView style={[styles.stage, { backgroundColor: colors.plate }]}>
      <StatusBar style="dark" />
      {/* The photo uses the whole screen; only the bar keeps clear of the status bar. */}
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.stage}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.frame, photoStyle]}>
            {uri ? (
              <Image
                source={uri}
                style={styles.photo}
                contentFit="contain"
                accessibilityLabel={product.data?.name ?? ''}
              />
            ) : null}
          </Animated.View>
        </GestureDetector>
        {/* Drawn after the photo so a zoomed photo never covers the way out. */}
        <View style={[styles.bar, { top: insets.top }]}>
          <Text numberOfLines={1} style={[styles.title, { color: colors.onPlate }]}>
            {product.data?.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={m.mobile_photo_close()}
            onPress={() => router.back()}
            hitSlop={8}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          >
            <Icon name={{ ios: 'xmark', android: 'close' }} tone="onPlate" />
          </Pressable>
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, isolation: 'isolate' },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    gap: spacing.sm,
  },
  title: { flex: 1, fontWeight: '500' },
  close: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  frame: { flex: 1, justifyContent: 'center' },
  photo: { width: '100%', aspectRatio: 1, mixBlendMode: 'multiply' },
});
