import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';
import { Project, Scene } from '../types';

// This type is defined by the SDK, but we use `any` for simplicity here
// as the full operation type is complex.
type VideoOperation = any;

const handleApiError = (err: unknown): never => {
    let errorMessage = 'An unknown API error occurred.';
    if (err instanceof Error) {
        // The SDK often wraps API errors in a generic Error object, 
        // with the real error details in the message string.
        errorMessage = err.message;
    } else if (typeof err === 'string') {
        errorMessage = err;
    }

    console.error("API Error caught in service:", errorMessage);

    // Check for specific error strings for more user-friendly messages
    if (errorMessage.includes("Requested entity was not found") || errorMessage.includes("API key not valid")) {
        throw new Error("API Key không hợp lệ hoặc đã hết hạn. Vui lòng chọn lại key của bạn.");
    }
    if (errorMessage.includes("RESOURCE_EXHAUSTED") || errorMessage.includes("429")) {
        throw new Error("Đã vượt quá hạn ngạch API (rate limit). Nếu bạn đang tạo nhiều video, hãy thử lại sau giây lát.");
    }
     if (errorMessage.includes("model is overloaded") || errorMessage.includes("503")) {
        throw new Error("Mô hình AI hiện đang quá tải. Vui lòng thử lại sau giây lát.");
    }
     if (errorMessage.includes("SAFETY")) {
        throw new Error("Yêu cầu của bạn đã bị chặn vì lý do an toàn. Vui lòng điều chỉnh prompt.");
    }

    // For other errors, throw the original (or parsed) message.
    throw new Error(errorMessage);
};


export const generateScript = async (projectDetails: Omit<Project, 'scenes' | 'apiKey' | 'model' | 'resolution' | 'aspectRatio' | 'referenceImages'>): Promise<string> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const prompt = `
            Bạn là một nhà biên kịch tài năng. Dựa trên các thông tin sau, hãy viết kịch bản cho một bộ phim ngắn.
            - Tiêu đề: ${projectDetails.title}
            - Mô tả: ${projectDetails.description}
            - Thể loại: ${projectDetails.genre}
            - Phong cách: ${projectDetails.style}
            - Chỉnh màu: ${projectDetails.colorGrading}
            - Ngôn ngữ: ${projectDetails.language}
            - Tổng thời lượng: ${projectDetails.duration} giây
            - Số lượng cảnh: ${projectDetails.sceneCount}

            Hãy tạo ra một chuỗi gồm ${projectDetails.sceneCount} cảnh. Mỗi cảnh nên là một mô tả ngắn gọn, súc tích về hành động, bối cảnh và cảm xúc, phù hợp để đưa vào một mô hình AI tạo video.
            Chỉ trả về một đối tượng JSON hợp lệ có cấu trúc như sau: { "scenes": [{ "prompt": "mô tả cảnh 1" }, { "prompt": "mô tả cảnh 2" }, ...] }.
            Không thêm bất kỳ văn bản nào khác ngoài đối tượng JSON.
        `;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        scenes: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    prompt: {
                                        type: Type.STRING,
                                        description: 'A short, concise description of the scene\'s action, setting, and mood.'
                                    }
                                },
                                required: ['prompt']
                            }
                        }
                    },
                    required: ['scenes']
                }
            }
        });

        return response.text;
    } catch(err) {
        handleApiError(err);
    }
};

export const generateVideoForScene = async (project: Project, scene: Scene, lastFrameBase64: string | null): Promise<VideoOperation> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const fullPrompt = [
            `Phong cách: ${project.style}, ${project.colorGrading}.`,
            scene.prompt.shotType,
            scene.prompt.lighting,
            scene.prompt.cameraMovement,
            scene.prompt.action,
        ].filter(Boolean).join('. ');

        let model = project.model || 'veo-3.1-generate-preview';
        let resolution = project.resolution || '720p';
        let aspectRatio = project.aspectRatio || '16:9';
        
        let imagePayload = lastFrameBase64 ? { image: { imageBytes: lastFrameBase64, mimeType: 'image/jpeg' } } : {};
        let referenceImagesPayload: any = {};

        if (project.referenceImages && project.referenceImages.length > 0) {
            // Enforce constraints for reference images
            model = 'veo-3.1-generate-preview';
            resolution = '720p';
            aspectRatio = '16:9';
            imagePayload = {}; // Cannot use start frame with reference images
            
            referenceImagesPayload = {
                referenceImages: project.referenceImages.map(img => ({
                    image: {
                        imageBytes: img.data,
                        mimeType: img.mimeType,
                    },
                    referenceType: 'ASSET',
                })),
            };
        }

        const operation = await ai.models.generateVideos({
            model,
            prompt: fullPrompt,
            ...imagePayload,
            config: {
                numberOfVideos: 1,
                resolution,
                aspectRatio,
                ...referenceImagesPayload,
            }
        });

        return operation;
    } catch (err) {
        handleApiError(err);
    }
};

export const generateSingleVideo = async (
    projectConfig: Pick<Project, 'model' | 'resolution' | 'aspectRatio'>,
    prompt: string,
    startImage: { data: string; mimeType: string } | null
): Promise<VideoOperation> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const imagePayload = startImage ? { image: { imageBytes: startImage.data, mimeType: startImage.mimeType } } : {};

        const operation = await ai.models.generateVideos({
            model: projectConfig.model || 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            ...imagePayload,
            config: {
                numberOfVideos: 1,
                resolution: projectConfig.resolution || '720p',
                aspectRatio: projectConfig.aspectRatio || '16:9',
            }
        });

        return operation;
    } catch (err) {
        handleApiError(err);
    }
};

export const pollVideoOperation = async (operationName: string): Promise<VideoOperation> => {
     try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const operation = await ai.operations.getVideosOperation({ name: operationName });
        return operation;
    } catch (err) {
         handleApiError(err);
    }
};