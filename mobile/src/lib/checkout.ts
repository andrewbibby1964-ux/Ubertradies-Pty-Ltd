import * as WebBrowser from "expo-web-browser";
import { Linking } from "react-native";

const STRIPE_HOSTS = ["checkout.stripe.com", "billing.stripe.com", "pay.stripe.com", "hooks.stripe.com"];

export function isStripeCheckoutUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return STRIPE_HOSTS.some((item) => host === item || host.endsWith(`.${item}`));
  } catch {
    return false;
  }
}

export function isExternalPaymentOrBrowserUrl(url: string): boolean {
  if (isStripeCheckoutUrl(url)) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "mailto:" || parsed.protocol === "tel:") return true;
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return true;
    const host = parsed.hostname.toLowerCase();
    return host !== "ubertradies.site" && host !== "www.ubertradies.site";
  } catch {
    return false;
  }
}

export async function openExternalCheckout(url: string): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(url, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      enableBarCollapsing: true,
      showTitle: true,
    });
  } catch {
    await Linking.openURL(url);
  }
}
