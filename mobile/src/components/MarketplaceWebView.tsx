import { ComponentType, ReactElement, Ref, useMemo, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { WebView as NativeWebView } from "react-native-webview";

type WebViewHandle = {
  reload: () => void;
};

type EmbeddedWebViewProps = {
  source: { uri: string };
  startInLoadingState?: boolean;
  sharedCookiesEnabled?: boolean;
  thirdPartyCookiesEnabled?: boolean;
  setSupportMultipleWindows?: boolean;
  originWhitelist?: string[];
  onError?: () => void;
  onHttpError?: () => void;
  renderLoading?: () => ReactElement;
  onShouldStartLoadWithRequest?: (request: { url: string }) => boolean;
};

// react-native-webview 14 still types the class component in a way that collapses to `never` under React 19.
const WebView = NativeWebView as unknown as ComponentType<EmbeddedWebViewProps & { ref?: Ref<WebViewHandle> }>;
import { COLORS } from "@/constants/brand";
import { PrimaryButton } from "@/components/PrimaryButton";
import { isExternalPaymentOrBrowserUrl, openExternalCheckout } from "@/lib/checkout";
import { sitePath } from "@/lib/config";
import { useOnline } from "@/hooks/use-online";

type Props = {
  path: string;
};

export function MarketplaceWebView({ path }: Props) {
  const online = useOnline();
  const uri = useMemo(() => sitePath(path), [path]);
  const webRef = useRef<WebViewHandle>(null);
  const [failed, setFailed] = useState(false);

  if (!online || failed) {
    return (
      <View style={styles.offline}>
        <Text style={styles.title}>{online ? "This marketplace page could not load" : "You are offline"}</Text>
        <Text style={styles.lead}>
          Native tabs, the Readiness Checklist, camera, sharing, and saved notification settings still work. Reconnect to open
          ubertradies.site.
        </Text>
        <PrimaryButton
          label="Try again"
          onPress={() => {
            setFailed(false);
            webRef.current?.reload();
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <WebView
        ref={webRef}
        source={{ uri }}
        startInLoadingState
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        setSupportMultipleWindows={false}
        originWhitelist={["https://*", "http://*", "ubertradies://*"]}
        onError={() => setFailed(true)}
        onHttpError={() => setFailed(true)}
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator color={COLORS.forest} />
          </View>
        )}
        onShouldStartLoadWithRequest={(request: { url: string }) => {
          if (isExternalPaymentOrBrowserUrl(request.url)) {
            void openExternalCheckout(request.url);
            return false;
          }
          return true;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: COLORS.cream },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.cream,
  },
  offline: {
    flex: 1,
    backgroundColor: COLORS.cream,
    padding: 24,
    justifyContent: "center",
    gap: 12,
  },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.ink },
  lead: { fontSize: 16, lineHeight: 23, color: COLORS.muted },
});
