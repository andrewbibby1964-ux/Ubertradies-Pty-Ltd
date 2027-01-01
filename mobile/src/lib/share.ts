import { Share } from "react-native";
import * as Sharing from "expo-sharing";
import { BRAND } from "@/constants/brand";
import { sitePath } from "@/lib/config";

export async function shareMarketplaceLink(options: {
  title: string;
  message: string;
  path: string;
}): Promise<void> {
  const url = sitePath(options.path);
  await Share.share({
    title: options.title,
    message: `${options.message}\n${url}`,
    url,
  });
}

export async function shareJob(jobId: string, title: string): Promise<void> {
  await shareMarketplaceLink({
    title: `Ubertradies job: ${title}`,
    message: `View this Ubertradies job: ${title}`,
    path: `/jobs/${jobId}`,
  });
}

export async function shareProvider(providerId: string, name: string): Promise<void> {
  await shareMarketplaceLink({
    title: `${name} on Ubertradies`,
    message: `View ${name} on the Ubertradies marketplace.`,
    path: `/tradies/${providerId}`,
  });
}

export async function shareReferral(): Promise<void> {
  await shareMarketplaceLink({
    title: "Join Ubertradies",
    message: `Post lawful work or list a trade on ${BRAND.name}, operated by ${BRAND.operator}.`,
    path: "/",
  });
}

export async function shareLocalPhoto(uri: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: "image/jpeg", dialogTitle: "Share photo" });
    return;
  }
  await Share.share({ url: uri, message: uri });
}
