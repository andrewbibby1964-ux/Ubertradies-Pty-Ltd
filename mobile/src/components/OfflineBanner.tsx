import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/brand";

export function OfflineBanner({ online }: { online: boolean }) {
  if (online) return null;
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.text}>You are offline. Native tools still work. Marketplace pages will reload when the connection returns.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  text: {
    color: COLORS.white,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
});
