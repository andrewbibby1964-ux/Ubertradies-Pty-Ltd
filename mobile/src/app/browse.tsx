import { useLocalSearchParams } from "expo-router";
import { MarketplaceWebView } from "@/components/MarketplaceWebView";

export default function BrowseScreen() {
  const params = useLocalSearchParams<{ path?: string }>();
  const path = typeof params.path === "string" && params.path.startsWith("/") ? params.path : "/";
  return <MarketplaceWebView path={path} />;
}
