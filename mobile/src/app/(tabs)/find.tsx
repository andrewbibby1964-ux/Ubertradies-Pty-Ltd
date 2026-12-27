import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { COLORS } from "@/constants/brand";
import { shareMarketplaceLink, shareReferral } from "@/lib/share";

export default function FindScreen() {
  const [query, setQuery] = useState("");

  function openDirectory() {
    const path = query.trim() ? `/tradies?q=${encodeURIComponent(query.trim())}` : "/tradies";
    router.push({ pathname: "/browse", params: { path } });
  }

  return (
    <Screen
      title="Find Services"
      lead="Search listed providers by trade, profession, country, and region. Sign in on the marketplace to open full listing details.">
      <View style={styles.card}>
        <Text style={styles.label}>Search providers</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Electrician, plumber, Sydney…"
          placeholderTextColor={COLORS.muted}
          style={styles.input}
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={openDirectory}
        />
        <PrimaryButton label="Search listed services" onPress={openDirectory} />
      </View>
      <PrimaryButton
        tone="ghost"
        label="Browse categories"
        onPress={() => router.push({ pathname: "/browse", params: { path: "/categories" } })}
      />
      <PrimaryButton
        tone="ghost"
        label="Share a provider search"
        onPress={() =>
          void shareMarketplaceLink({
            title: "Find services on Uber Tradies",
            message: query.trim() ? `Search Uber Tradies for ${query.trim()}` : "Find listed providers on Uber Tradies.",
            path: query.trim() ? `/tradies?q=${encodeURIComponent(query.trim())}` : "/tradies",
          })
        }
      />
      <PrimaryButton tone="orange" label="Share Uber Tradies" onPress={() => void shareReferral()} />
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
  label: { fontWeight: "800", color: COLORS.ink },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: COLORS.ink,
    backgroundColor: COLORS.white,
  },
});
