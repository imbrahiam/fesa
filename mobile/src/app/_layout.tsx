import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { queryClient } from '@/core/query-client';
import { useTheme } from '@/core/theme';
import { useSessionUser } from '@/features/auth/data/session';
import { AlertNavigation } from '@/features/notifications/presentation/alerts';
import { RequestDraftProvider } from '@/features/requests/data/request-draft-provider';
import { RequestUpdates } from '@/features/requests/presentation/request-updates';
import { m } from '@/paraglide/messages';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { scheme, colors } = useTheme();
  const { user, isPending } = useSessionUser();

  // Keep the splash until the stored session is read, so the first screen is the right one.
  useEffect(() => {
    if (!isPending) void SplashScreen.hideAsync();
  }, [isPending]);

  const navigationTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <QueryClientProvider client={queryClient}>
      <RequestDraftProvider>
        <ThemeProvider
          value={{
            ...navigationTheme,
            colors: {
              ...navigationTheme.colors,
              background: colors.background,
              card: colors.background,
              text: colors.foreground,
              border: colors.border,
              primary: colors.foreground,
            },
          }}
        >
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              headerBackButtonDisplayMode: 'minimal',
              // The bar sits on the page colour; Material's elevation shadow reads harsh.
              headerShadowVisible: false,
              // Same voice as the tab titles: small, centred, semibold.
              headerTitleAlign: 'center',
              headerTitleStyle: { fontSize: 15, fontWeight: '600' },
              headerStyle: { backgroundColor: colors.background },
            }}
          >
            {/* Nothing in the app is public: without a session the only screen is sign in. */}
            <Stack.Protected guard={user === null}>
              <Stack.Screen name="sign-in" options={{ headerShown: false }} />
              <Stack.Screen name="sign-up" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={user !== null}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="requests/[requestId]"
                options={{ title: m.mobile_request_detail() }}
              />
              <Stack.Screen name="product/[productId]" options={{ title: '' }} />
              <Stack.Screen
                name="photo/[productId]"
                options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }}
              />
              <Stack.Screen
                name="requests/new"
                options={{ title: m.mobile_new_request_title(), presentation: 'modal' }}
              />
              <Stack.Screen
                name="requests/created"
                options={{ headerShown: false, presentation: 'modal', gestureEnabled: false }}
              />
            </Stack.Protected>
          </Stack>
          {user?.role === 'customer' && (
            <RequestUpdates key={`events-${user.id}`} userId={user.id} />
          )}
          {user && <AlertNavigation key={user.id} />}
        </ThemeProvider>
      </RequestDraftProvider>
    </QueryClientProvider>
  );
}
