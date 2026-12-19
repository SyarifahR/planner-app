import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export const RECEIPT_MAX_WIDTH = 1600;
export const RECEIPT_QUALITY = 0.7;

export type PreparedImage = {
  uri: string;
  base64: string;
  width: number;
  height: number;
};

export type PickResult =
  { status: 'picked'; image: PreparedImage } | { status: 'cancelled' } | { status: 'denied' };

export type ImageSource = 'camera' | 'library';

export async function prepareImage(uri: string, width: number): Promise<PreparedImage> {
  const context = ImageManipulator.manipulate(uri);
  if (width > RECEIPT_MAX_WIDTH) context.resize({ width: RECEIPT_MAX_WIDTH });
  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({
    compress: RECEIPT_QUALITY,
    format: SaveFormat.JPEG,
    base64: true,
  });
  return {
    uri: result.uri,
    base64: result.base64 ?? '',
    width: result.width,
    height: result.height,
  };
}

export async function pickReceiptImage(source: ImageSource): Promise<PickResult> {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  let result: ImagePicker.ImagePickerResult;
  if (source === 'camera') {
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return { status: 'denied' };
    }
    result = await ImagePicker.launchCameraAsync(options);
  } else {
    result = await ImagePicker.launchImageLibraryAsync(options);
  }
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return { status: 'cancelled' };
  return { status: 'picked', image: await prepareImage(asset.uri, asset.width) };
}
