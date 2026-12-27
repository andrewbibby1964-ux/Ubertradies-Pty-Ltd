import { useEffect, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { BRAND, COLORS } from "@/constants/brand";
import { MARKETPLACE_PATHS, appDeepLink } from "@/lib/config";
import { getStoredPushTokens, registerForPushNotificationsAsync } from "@/lib/notifications";
import { shareReferral } from "@/lib/share";

export default function MoreScreen() {
  const [pushNote, setPushNote] = useState("Notification permission has not been requested yet.");

  useEffect(() => {
    getStoredPushTokens()
      .then((tokens) => {
        if (tokens.expoPushToken || tokens.devicePushToken) {
          setPushNote("A push token is stored on this device and ready to send to the marketplace.");
        }
      })
      .catch(() => undefined);
  }, []);

  async function enablePush() {
    const result = await registerForPushNotificationsAsync();
    if (!result.granted) {
      setPushNote(result.reason || "Notifications are off.");
      return;
    }
    setPushNote(
      result.expoPushToken
        ? `Expo push token registered: ${result.expoPushToken}`
        : result.reason || "Permission granted. Native APNs / FCM token captured where available.",
    );
  }

  return (
    <Screen
      title="More / Support"
      lead={`${BRAND.operator} · ABN ${BRAND.abn} · ACN ${BRAND.acn}. Official support: ${BRAND.supportEmail}.`}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Push notifications</Text>
        <Text style={styles.cardBody}>{pushNote}</Text>
        <PrimaryButton label="Enable job and quote alerts" onPress={() => void enablePush()} />
      </View>

      <PrimaryButton tone="ghost" label="FAQ and support" onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.faq } })} />
      <PrimaryButton tone="ghost" label="Contact" onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.contact } })} />
      <PrimaryButton tone="ghost" label="Privacy Policy" onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.privacy } })} />
      <PrimaryButton tone="ghost" label="Terms" onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.terms } })} />
      <PrimaryButton tone="orange" label="Share referral link" onPress={() => void shareReferral()} />
      <PrimaryButton tone="ghost" label={`Call ${BRAND.phone}`} onPress={() => void Linking.openURL(`tel:${BRAND.phoneTel}`)} />
      <PrimaryButton tone="ghost" label={`Email ${BRAND.supportEmail}`} onPress={() => void Linking.openURL(`mailto:${BRAND.supportEmail}`)} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Deep links</Text>
        <Text style={styles.cardBody}>Custom scheme: {appDeepLink("/jobs/new")}</Text>
        <Text style={styles.cardBody}>Universal link: {BRAND.siteUrl}/tradies</Text>
        <Text style={styles.cardBody}>{BRAND.copyright}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  cardTitle: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  cardBody: { color: COLORS.muted, lineHeight: 21 },
});
