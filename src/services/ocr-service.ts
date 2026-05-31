import { Platform } from 'react-native';

let MLKitTextRecognition: any = null;
let MLKitScript: any = { CHINESE: 'Chinese' };

try {
  const mod = require('@react-native-ml-kit/text-recognition');
  MLKitTextRecognition = mod?.default ?? mod;
  MLKitScript = mod?.TextRecognitionScript ?? MLKitScript;
} catch {
  // ML Kit not available (Expo Go / web)
}

export async function recognizeText(imageUri: string): Promise<string> {
  if (!MLKitTextRecognition) {
    throw new Error('文字识别需要原生构建支持。');
  }
  const result = await MLKitTextRecognition.recognize(imageUri, MLKitScript.CHINESE);
  if (!result || !result.text) {
    throw new Error('图片中未识别到文字，请确保图片清晰且包含文字内容。');
  }
  return result.text;
}

export function isOcrAvailable(): boolean {
  return MLKitTextRecognition != null && Platform.OS !== 'web';
}
