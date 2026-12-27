import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { COLORS } from "@/constants/brand";
import { startDemoSession } from "@/lib/api";
import { MARKETPLACE_PATHS } from "@/lib/config";
import { pickJobOrProfilePhoto, takeJobOrProfilePhoto, type PickedPhoto } from "@/lib/photos";

export default function AccountScreen() {
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [demoNote, setDemoNote] = useState("Demo accounts are never charged.");

  async function openDemo(role: "customer" | "tradie") {
    const ok = await startDemoSession(role);
    setDemoNote(ok ? `Demo ${role} session requested. Opening the portal…` : "Open Sign in and tap Demo Customer or Demo Tradie.");
    router.push({
      pathname: "/browse",
      params: { path: role === "tradie" ? MARKETPLACE_PATHS.tradiePortal : MARKETPLACE_PATHS.dashboard },
    });
  }

  return (
    <Screen
      title="Account / Tradie Portal"
      lead="Sign in, register, manage a customer dashboard, or open the tradie portal. Platform credit Checkout opens in a secure browser, not inside the embedded page.">
      <PrimaryButton label="Sign in" onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.login } })} />
      <PrimaryButton
        tone="ghost"
        label="Create an account"
        onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.register } })}
      />
      <PrimaryButton
        tone="ghost"
        label="Customer dashboard"
        onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.dashboard } })}
      />
      <PrimaryButton
        tone="ghost"
        label="Tradie portal"
        onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.tradiePortal } })}
      />
      <PrimaryButton
        tone="ghost"
        label="Platform credits"
        onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.credits } })}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>App Review demo</Text>
        <Text style={styles.cardBody}>{demoNote}</Text>
        <PrimaryButton label="Demo customer" onPress={() => void openDemo("customer")} />
        <PrimaryButton tone="ghost" label="Demo tradie" onPress={() => void openDemo("tradie")} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Profile photo</Text>
        <Text style={styles.cardBody}>Use the native camera or library, then upload the photo on your marketplace profile.</Text>
        <PrimaryButton
          label="Take profile photo"
          onPress={() => {
            void takeJobOrProfilePhoto().then((next) => next && setPhoto(next));
          }}
        />
        <PrimaryButton
          tone="ghost"
          label="Choose profile photo"
          onPress={() => {
            void pickJobOrProfilePhoto().then((next) => next && setPhoto(next));
          }}
        />
        {photo ? <Image source={{ uri: photo.uri }} style={styles.photo} /> : null}
        <PrimaryButton
          tone="ghost"
          label="Open provider profile"
          onPress={() => router.push({ pathname: "/browse", params: { path: MARKETPLACE_PATHS.tradieProfile } })}
        />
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
    gap: 10,
  },
  cardTitle: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  cardBody: { color: COLORS.muted, lineHeight: 21 },
  photo: { width: "100%", height: 180, borderRadius: 12, backgroundColor: COLORS.line },
});
