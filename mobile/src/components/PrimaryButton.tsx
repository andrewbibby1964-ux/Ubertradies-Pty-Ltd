import { Pressable, StyleSheet, Text } from "react-native";
import { COLORS } from "@/constants/brand";

type Props = {
  label: string;
  onPress: () => void;
  tone?: "forest" | "ghost" | "orange";
  disabled?: boolean;
};

export function PrimaryButton({ label, onPress, tone = "forest", disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        tone === "forest" && styles.forest,
        tone === "orange" && styles.orange,
        tone === "ghost" && styles.ghost,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text style={[styles.label, tone === "ghost" && styles.ghostLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    alignItems: "center",
  },
  forest: { backgroundColor: COLORS.forest },
  orange: { backgroundColor: COLORS.orange },
  ghost: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  pressed: { opacity: 0.86 },
  disabled: { opacity: 0.5 },
  label: { color: COLORS.white, fontWeight: "700", fontSize: 16 },
  ghostLabel: { color: COLORS.ink },
});
