import { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/constants/brand";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useOnline } from "@/hooks/use-online";

type Props = {
  title: string;
  lead?: string;
  children: ReactNode;
};

export function Screen({ title, lead, children }: Props) {
  const online = useOnline();
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <OfflineBanner online={online} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>UBERTRADIES PTY LTD</Text>
        <Text style={styles.title}>{title}</Text>
        {lead ? <Text style={styles.lead}>{lead}</Text> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 20, paddingBottom: 72, gap: 8 },
  kicker: {
    color: COLORS.forest,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: { color: COLORS.ink, fontSize: 30, fontWeight: "800" },
  lead: { color: COLORS.muted, fontSize: 16, lineHeight: 23 },
  body: { marginTop: 12, gap: 12 },
});
