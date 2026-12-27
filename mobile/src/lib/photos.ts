import * as ImagePicker from "expo-image-picker";

export type PickedPhoto = {
  uri: string;
  width: number;
  height: number;
  source: "camera" | "library";
};

async function ensureCameraPermission(): Promise<boolean> {
  const current = await ImagePicker.getCameraPermissionsAsync();
  if (current.granted) return true;
  const next = await ImagePicker.requestCameraPermissionsAsync();
  return next.granted;
}

async function ensureLibraryPermission(): Promise<boolean> {
  const current = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (current.granted) return true;
  const next = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return next.granted;
}

export async function takeJobOrProfilePhoto(): Promise<PickedPhoto | null> {
  const allowed = await ensureCameraPermission();
  if (!allowed) return null;
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    quality: 0.8,
    allowsEditing: true,
  });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, width: asset.width, height: asset.height, source: "camera" };
}

export async function pickJobOrProfilePhoto(): Promise<PickedPhoto | null> {
  const allowed = await ensureLibraryPermission();
  if (!allowed) return null;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8,
    allowsEditing: true,
  });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, width: asset.width, height: asset.height, source: "library" };
}
