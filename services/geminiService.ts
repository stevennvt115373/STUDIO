
import { GoogleGenAI } from "@google/genai";
import { GenerationConfig, GeneratedImage } from "../types";

/**
 * Optic-Prime Engine v4.1 - CREDIT OPTIMIZED & ABSOLUTE PRECISION
 * Chuyên gia Computer Vision & Fashion Photography.
 * Tối ưu hóa để chạy ổn định trong giới hạn Quota/Credit.
 */
export const generateLookbookImages = async (
  sourceBase64: string,
  config: GenerationConfig
): Promise<GeneratedImage[]> => {
  const apiKey = process.env.API_KEY;
  
  // TỐI ƯU: Nếu không có API Key, trả về ảnh mock (giả lập) để app vẫn hoạt động
  if (!apiKey) {
    console.warn("No API Key detected. Running in Mock Mode.");
    await new Promise(r => setTimeout(r, 1500)); // Giả lập thời gian chờ 1 lần cho tất cả
    const mockResults: GeneratedImage[] = [];
    for (let i = 0; i < config.quantity; i++) {
      // Tạo URL ảnh ngẫu nhiên từ picsum để demo
      const randomSeed = Math.random().toString(36).substring(7);
      const width = config.aspectRatio === '16:9' ? 1280 : config.aspectRatio === '9:16' ? 720 : 800;
      const height = config.aspectRatio === '16:9' ? 720 : config.aspectRatio === '9:16' ? 1280 : 1066;
      
      mockResults.push({
        id: randomSeed.toUpperCase(),
        url: `https://picsum.photos/seed/${randomSeed}/${width}/${height}`,
        config: { ...config },
        status: 'completed',
        timestamp: Date.now()
      });
    }
    return mockResults;
  }

  // Khởi tạo ngay trước khi dùng để lấy key mới nhất
  const ai = new GoogleGenAI({ apiKey });
  const modelName = config.engine;

  const base64Clean = sourceBase64.replace(/^data:image\/\w+;base64,/, "");
  const mimeType = sourceBase64.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/png';

  const getPerspectiveMatrix = (scale: string) => {
    switch (scale) {
      case 'full-body':
        return [
          "FULL-LENGTH WIDE SHOT (FRONT): Camera positioned far back. Entire body from top of head to bottom of shoes MUST be clearly visible. Straight-on frontal view showcasing the complete silhouette.",
          "FULL-LENGTH 3/4 ANGLE: Camera zoomed out. Head-to-toe visibility including footwear. Slight body turn to emphasize depth, drape, and 3D structure of the garment.",
          "FULL-LENGTH LOW ANGLE (HERO): Camera placed low, pointing slightly up. Full body visible from shoes to head. Emphasizes height, power, and the structural flow of the outfit.",
          "FULL-LENGTH WALKING/DYNAMIC: Wide shot capturing the model in mid-stride. Entire body and shoes visible. Highlights fabric movement, kinetic energy, and natural drape.",
          "FULL-LENGTH BACK/SIDE TURN: Wide shot showing the back and side profile from head to toe. Emphasizes the back design, shoulder fit, and rear silhouette."
        ];
      case 'close-up':
        return [
          "MACRO TEXTURE: Extreme close-up on fabric weave, stitching, and material quality.",
          "UPPER TORSO DETAIL: Close-up focusing on the neckline, collar, and chest area.",
          "SIDE DETAIL: Close-up on the side seams, pockets, or sleeve cuffs.",
          "BACK DETAIL: Close-up on the back construction and shoulder fit.",
          "FABRIC DRAPE DETAIL: Close-up showing how the fabric folds and catches light."
        ];
      case 'standard':
      default:
        return [
          "MEDIUM SHOT FRONT: Thigh-up frontal view, showcasing the primary design balance.",
          "MEDIUM SHOT 3/4: Thigh-up slight turn, emphasizing garment depth and sleeve construction.",
          "MEDIUM SHOT SIDE: Thigh-up side profile, highlighting the side drape.",
          "MEDIUM SHOT BACK-TURN: Thigh-up showing the shoulder fit and back transition.",
          "MEDIUM SHOT HIGH-ANGLE: Thigh-up looking slightly down to emphasize the neckline."
        ];
    }
  };

  const getModelPrompt = () => {
    let ethnicity = config.modelType === 'asian' ? "East Asian (Vietnamese/Korean/Japanese)" : "";
    
    let baseModel = `professional ${config.modelType === 'asian' || config.gender === 'female' ? 'Asian' : 'Western'} model`;

    const asianDetail = config.modelType === 'asian'
      ? ", natural dark hair, almond-shaped expressive eyes, smooth radiant skin, realistic proportions" 
      : "";

    return `${baseModel}${asianDetail}`;
  };

  const results: GeneratedImage[] = [];
  const perspectiveMatrix = getPerspectiveMatrix(config.shotScale);

  // TỐI ƯU QUOTA: Chạy tuần tự thay vì Promise.all để tránh spike 429
  for (let i = 0; i < config.quantity; i++) {
    const angleInstruction = perspectiveMatrix[i % perspectiveMatrix.length];
    
    const prompt = `
      [SYSTEM: LUMIÈRE OPTIC-PRIME v4.1 - ABSOLUTE FIDELITY]
      GOAL: Render a commercial-grade fashion asset that is 100% FAITHFUL to the provided garment.

      STRICT PRODUCT INTEGRATION:
      - REFERENCE IMAGE IS THE TRUTH: Treat the garment as an immutable object. Do NOT change color, fabric texture, button layout, or patterns.
      - VIEWPOINT & FRAMING: ${angleInstruction}
      - FABRIC: Simulate realistic physics (gravity, tension) based on materials seen in the source.

      MODEL: ${getModelPrompt()}. Pose: ${config.pose.replace('-', ' ')}. Expression: neutral and professional.
      STUDIO: Style: ${config.styles.join(" & ")}. Lighting: ${config.lighting.replace('-', ' ')}. Ultra-sharp focus, f/8 aperture.
      QUALITY: 4K fidelity, medium format photography. 
      STRICT: No hallucinations. No extra pockets. No changed collars.
    `;

    try {
      const imageConfig: any = { 
        aspectRatio: config.aspectRatio,
        // TỐI ƯU CREDIT: Mặc định 1K cho ổn định, chỉ 2K nếu là Pro và user thực sự cần.
        imageSize: modelName.includes('pro') ? "1K" : "1K" 
      };

      const response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            { inlineData: { data: base64Clean, mimeType: mimeType } },
            { text: prompt }
          ]
        },
        config: { 
          imageConfig,
          // TỐI ƯU CREDIT: Giảm thinkingBudget để tiết kiệm input tokens
          thinkingConfig: modelName.includes('pro') ? { thinkingBudget: 2000 } : undefined 
        }
      });

      const candidate = response.candidates?.[0];
      if (!candidate) continue;
      if (candidate.finishReason === 'SAFETY') continue;

      let imageUrl = '';
      if (candidate.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (imageUrl) {
        results.push({
          id: Math.random().toString(36).substring(7).toUpperCase(),
          url: imageUrl,
          config: { ...config },
          status: 'completed',
          timestamp: Date.now()
        });
      }

      // Nghỉ một chút giữa các lần gọi để bypass rate limit (đặc biệt là bản Free)
      if (config.quantity > 1) {
        await new Promise(r => setTimeout(r, 1500));
      }

    } catch (e: any) {
      console.error("Batch error at index", i, e);
      // Nếu là lỗi Quota, dừng batch ngay lập tức để báo cho user
      if (e?.message?.includes("429") || e?.message?.includes("RESOURCE_EXHAUSTED")) {
        if (results.length > 0) return results; // Trả về những gì đã làm được
        throw e;
      }
    }
  }

  if (results.length === 0) throw new Error("FRAME_BUFFER_EMPTY: Could not render any images. Please check your credits or source image.");
  return results;
};
