
export type Gender = 'female' | 'male';
export type LookbookStyle = 'mannequin' | 'lifestyle' | 'cyclorama' | 'editorial' | 'flat-lay';
export type ModelType = 
  | 'none' 
  | 'mannequin' 
  | 'asian' 
  | 'western' 
  | 'african' 
  | 'latino' 
  | 'middle-eastern' 
  | 'south-asian' 
  | 'plus-size' 
  | 'mature';
export type BackgroundType = 'studio' | 'indoor' | 'cyclorama' | 'minimalist' | 'concrete';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
export type PoseVariation = 'static' | 'slight-angle' | 'editorial' | 'dynamic';
export type LightingMood = 'soft-daylight' | 'studio-neutral' | 'dramatic-shadow' | 'warm-indoor';
export type CameraAngle = 'eye-level' | 'low-angle' | 'high-angle';
export type FabricEmphasis = 'normal' | 'high-detail';
export type ModelEngine = 'gemini-3-pro-image-preview' | 'gemini-2.5-flash-image';
export type ShotScale = 'standard' | 'full-body' | 'close-up';
export type Language = 'en' | 'vi';

export interface GenerationConfig {
  gender: Gender;
  styles: LookbookStyle[];
  modelType: ModelType;
  backgroundType: BackgroundType;
  aspectRatio: AspectRatio;
  quantity: number;
  pose: PoseVariation;
  lighting: LightingMood;
  angle: CameraAngle;
  fabricDetail: FabricEmphasis;
  engine: ModelEngine;
  shotScale: ShotScale;
  language: Language;
}

export interface GeneratedImage {
  id: string;
  url: string;
  config: GenerationConfig;
  status: 'pending' | 'completed' | 'failed';
  timestamp: number;
}

// --- Facebook Auto-Post B2B ---

export type B2BPostTopic =
  | 'ket-noi-nha-cung-cap'
  | 'tim-nha-may-gia-cong'
  | 'cong-suat-san-xuat'
  | 'chat-luong-xuat-khau'
  | 'xu-huong-thi-truong'
  | 'nguyen-lieu-vai-moi'
  | 'hop-tac-san-xuat'
  | 'don-hang-xuat-khau';

export interface B2BContent {
  topic: B2BPostTopic | string;
  caption: string;
  hashtags: string[];
  imagePrompt: string;
}

export interface FacebookConfig {
  accessToken: string;
  targetId: string; // me hoặc page-id
  postTarget: 'personal' | 'page';
}

export type FacebookPostStatus =
  | 'idle'
  | 'generating-content'
  | 'generating-image'
  | 'posting'
  | 'success'
  | 'error';

export interface FacebookPostResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}
