import { task, tasks } from "@trigger.dev/sdk";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

interface LLMInput {
  system_prompt?: string;
  user_message: string;
  images?: string[];
}

export const runLLMTask = task({
  id: "run-llm",
  run: async (payload: { inputs: LLMInput; config: { model?: string; temperature?: number } }) => {
    const { inputs, config } = payload;
    const { system_prompt, user_message, images } = inputs;

    if (!user_message) {
      throw new Error("User message is required");
    }

    const selectedModel = genAI.getGenerativeModel({
      model: config.model || "gemini-1.5-flash",
      safetySettings,
      generationConfig: {
        temperature: config.temperature || 0.7,
        maxOutputTokens: 2048,
      },
    });

    let prompt = user_message;
    if (system_prompt) {
      prompt = `${system_prompt}\n\n${user_message}`;
    }

    let result;
    if (images && images.length > 0) {
      const imageParts = await Promise.all(
        images.map(async (imgUrl: string) => {
          const response = await fetch(imgUrl);
          const arrayBuffer = await response.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString("base64");
          const mimeType = imgUrl.match(/data:([^;]+)/)?.[1] || "image/jpeg";
          return {
            inlineData: {
              data: base64,
              mimeType,
            },
          };
        })
      );
      result = await selectedModel.generateContent([prompt, ...imageParts]);
    } else {
      result = await selectedModel.generateContent(prompt);
    }

    const response = await result.response;
    const text = response.text();

    return {
      text,
      model: config.model || "gemini-1.5-flash",
    };
  },
});

interface CropImageInput {
  image_url: string;
  x_percent: number;
  y_percent: number;
  width_percent: number;
  height_percent: number;
}

export const cropImageTask = task({
  id: "crop-image",
  run: async (payload: { inputs: CropImageInput }) => {
    const { inputs } = payload;
    const { image_url, x_percent, y_percent, width_percent, height_percent } = inputs;

    if (!image_url) {
      throw new Error("Image URL is required");
    }

    const cropParams = {
      x: Math.round((x_percent || 0) / 100 * 1000),
      y: Math.round((y_percent || 0) / 100 * 1000),
      width: Math.round((width_percent || 100) / 100 * 1000),
      height: Math.round((height_percent || 100) / 100 * 1000),
    };

    const croppedUrl = `${image_url}&crop=${cropParams.x},${cropParams.y},${cropParams.width},${cropParams.height}`;

    return {
      cropped_image_url: croppedUrl,
      original_url: image_url,
      crop_params: cropParams,
    };
  },
});

interface ExtractFrameInput {
  video_url: string;
  timestamp: number;
}

export const extractFrameTask = task({
  id: "extract-frame",
  run: async (payload: { inputs: ExtractFrameInput }) => {
    const { inputs } = payload;
    const { video_url, timestamp } = inputs;

    if (!video_url) {
      throw new Error("Video URL is required");
    }

    const frameUrl = `${video_url}&frame=${timestamp || 0}`;

    return {
      frame_url: frameUrl,
      video_url,
      timestamp: timestamp || 0,
    };
  },
});

export async function triggerNodeExecution(
  nodeType: string,
  inputs: LLMInput | CropImageInput | ExtractFrameInput,
  config?: { model?: string; temperature?: number }
) {
  switch (nodeType) {
    case "llm":
      return await tasks.trigger("run-llm", { inputs: inputs as LLMInput, config });
    case "cropImage":
      return await tasks.trigger("crop-image", { inputs: inputs as CropImageInput });
    case "extractFrame":
      return await tasks.trigger("extract-frame", { inputs: inputs as ExtractFrameInput });
    default:
      throw new Error(`Unknown node type: ${nodeType}`);
  }
}
