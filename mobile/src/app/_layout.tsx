import { Stack } from "expo-router";
import * as Linking from "expo-linking";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { COLORS } from "@/constants/brand";
import { openIncomingUrl } from "@/lib/linking";
import { registerForPushNotificationsAsync } from "@/lib/notifications";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
    registerForPushNotificationsAsync().catch(() => undefined);

    Linking.getInitialURL()
      .then((url) => openIncomingUrl(url))
      .catch(() => undefined);

    const subscription = Linking.addEventListener("url", ({ url }) => {
      openIncomingUrl(url);
    });
    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.cream },
          headerTintColor: COLORS.ink,
          contentStyle: { backgroundColor: COLORS.cream, flex: 1 },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="browse" options={{ title: "Uber Tradies" }} />
      </Stack>
    </>
  );
}
