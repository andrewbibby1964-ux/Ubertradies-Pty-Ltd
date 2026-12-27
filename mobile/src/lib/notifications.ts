import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const TOKEN_KEY = "ut_push_token";
const DEVICE_TOKEN_KEY = "ut_device_push_token";

export type PushRegistration = {
  granted: boolean;
  expoPushToken: string | null;
  devicePushToken: string | null;
  reason?: string;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function getStoredPushTokens(): Promise<{ expoPushToken: string | null; devicePushToken: string | null }> {
  const [expoPushToken, devicePushToken] = await Promise.all([
    AsyncStorage.getItem(TOKEN_KEY),
    AsyncStorage.getItem(DEVICE_TOKEN_KEY),
  ]);
  return { expoPushToken, devicePushToken };
}

export async function registerForPushNotificationsAsync(): Promise<PushRegistration> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("marketplace", {
      name: "Marketplace updates",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 180, 120, 180],
      lightColor: "#1b5e45",
    });
  }

  if (!Device.isDevice && Platform.OS !== "web") {
    return {
      granted: false,
      expoPushToken: null,
      devicePushToken: null,
      reason: "Push tokens are issued on a physical device or a supported simulator.",
    };
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }
  if (status !== "granted") {
    return {
      granted: false,
      expoPushToken: null,
      devicePushToken: null,
      reason: "Notification permission was not granted.",
    };
  }

  let expoPushToken: string | null = null;
  let devicePushToken: string | null = null;

  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (projectId) {
      expoPushToken = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      await AsyncStorage.setItem(TOKEN_KEY, expoPushToken);
    }
  } catch (error) {
    expoPushToken = null;
    if (!devicePushToken) {
      // Continue and still try the native APNs / FCM token.
      void error;
    }
  }

  try {
    const native = await Notifications.getDevicePushTokenAsync();
    devicePushToken = typeof native.data === "string" ? native.data : JSON.stringify(native.data);
    await AsyncStorage.setItem(DEVICE_TOKEN_KEY, devicePushToken);
  } catch {
    devicePushToken = null;
  }

  return {
    granted: true,
    expoPushToken,
    devicePushToken,
    reason: expoPushToken
      ? undefined
      : "Permission granted. Run eas init so Expo can issue a project push token, then register again.",
  };
}
