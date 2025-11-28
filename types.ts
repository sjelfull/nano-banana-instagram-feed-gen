export interface AestheticPreset {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
}

export type Resolution = '1K' | '2K' | '4K';

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export interface GenerationState {
  isGenerating: boolean;
  generatedImage: string | null; // Base64 of the final grid
  error: string | null;
}
