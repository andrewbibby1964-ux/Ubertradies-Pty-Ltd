import { Tabs, TabList, TabSlot, TabTrigger } from "expo-router/ui";
import { Pressable, StyleSheet, Text } from "react-native";
import { COLORS } from "@/constants/brand";

const TABS = [
  { name: "index", href: "/", label: "Home" },
  { name: "find", href: "/find", label: "Find" },
  { name: "readiness", href: "/readiness", label: "Ready" },
  { name: "account", href: "/account", label: "Account" },
  { name: "more", href: "/more", label: "More" },
] as const;

export default function WebTabsLayout() {
  return (
    <Tabs style={styles.shell}>
      <TabSlot style={styles.slot} />
      <TabList style={styles.tabList}>
        {TABS.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
            <Pressable style={styles.tab}>
              <Text style={styles.tabLabel}>{tab.label}</Text>
            </Pressable>
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    height: "100%",
    backgroundColor: COLORS.cream,
  },
  slot: {
    flex: 1,
  },
  tabList: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  tabLabel: {
    color: COLORS.forest,
    fontWeight: "700",
    fontSize: 13,
  },
});
