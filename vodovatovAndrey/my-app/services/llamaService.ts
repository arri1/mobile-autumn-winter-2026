import {
  llama,
  downloadModel,
  isModelDownloaded,
  getModelPath,
} from '@react-native-ai/llama';

import type { DownloadProgress } from '@react-native-ai/llama';

// Модель Qwen 2.5 0.5B Instruct Q4
const MODEL_ID =
  'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

export type ModelStatus =
  | 'downloading'
  | 'loading'
  | 'ready'
  | 'error';

export async function initializeLlama(
  onProgress?: (progress: number) => void,
) {
  let modelPath: string;

  // Проверяем, скачана ли модель ранее
  const downloaded = await isModelDownloaded(MODEL_ID);

  if (downloaded) {
    modelPath = getModelPath(MODEL_ID);
  } else {
    // Скачиваем модель с Hugging Face
    modelPath = await downloadModel(
      MODEL_ID,
      (progress: DownloadProgress) => {
        onProgress?.(progress.percentage);
      },
    );
  }

  // Создаём языковую модель
  const model = llama.languageModel(modelPath);

  // Загружаем модель в память
  await model.prepare();

  return model;
}