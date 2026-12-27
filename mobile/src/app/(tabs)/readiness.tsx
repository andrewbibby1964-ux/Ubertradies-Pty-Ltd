import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { COLORS } from "@/constants/brand";
import {
  READINESS_CHECKS,
  READINESS_STORAGE_KEY,
  completedReadinessCount,
  emptyReadinessState,
} from "@/lib/readiness";

export default function ReadinessScreen() {
  const [state, setState] = useState<Record<string, boolean>>(emptyReadinessState);

  useEffect(() => {
    AsyncStorage.getItem(READINESS_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Record<string, boolean>;
        setState({ ...emptyReadinessState(), ...parsed });
      })
      .catch(() => undefined);
  }, []);

  async function toggle(id: string) {
    const next = { ...state, [id]: !state[id] };
    setState(next);
    await AsyncStorage.setItem(READINESS_STORAGE_KEY, JSON.stringify(next));
  }

  async function reset() {
    const next = emptyReadinessState();
    setState(next);
    await AsyncStorage.setItem(READINESS_STORAGE_KEY, JSON.stringify(next));
  }

  return (
    <Screen
      title="Readiness Checklist"
      lead="This 8-step checklist stays on this device. It is not sent to UBERTRADIES PTY LTD and does not grant a licence, insurance, or approval.">
      <Text style={styles.progress}>
        {completedReadinessCount(state)}/{READINESS_CHECKS.length} checks complete
      </Text>
      {READINESS_CHECKS.map((check) => {
        const done = Boolean(state[check.id]);
        return (
          <Pressable key={check.id} onPress={() => void toggle(check.id)} style={[styles.card, done && styles.cardDone]}>
            <Text style={styles.checkTitle}>
              {done ? "✓ " : "○ "}
              {check.title}
            </Text>
            <Text style={styles.prompt}>{check.prompt}</Text>
          </Pressable>
        );
      })}
      <PrimaryButton tone="ghost" label="Reset checklist" onPress={() => void reset()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { fontWeight: "800", color: COLORS.forest, fontSize: 16 },
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardDone: { borderColor: COLORS.forest, backgroundColor: "#eef6f1" },
  checkTitle: { fontWeight: "800", color: COLORS.ink, fontSize: 16 },
  prompt: { color: COLORS.muted, lineHeight: 21 },
});
