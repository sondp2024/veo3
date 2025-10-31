import React, { useState, useEffect } from 'react';
import { useProjectStore } from '../store/projectStore';
import Button from './Button';
import { UploadIcon, XIcon, LoadingIcon } from './icons';
import { fileToBase64 } from '../utils/fileUtils';
import { generateSingleVideo, pollVideoOperation } from '../services/geminiService';
import ApiErrorDisplay from './ApiErrorDisplay';


const AdvancedControlsTab = () => {
    const { project, setProjectDetails } = useProjectStore();
    const [isUploading, setIsUploading] = useState(false);
    
    // State for single video generation
    const [singlePrompt, setSinglePrompt] = useState('');
    const [startImage, setStartImage] = useState<{ data: string; mimeType: string } | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationError, setGenerationError] = useState<string | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    
    // API Key state
    const [isKeySelected, setIsKeySelected] = useState(false);
    useEffect(() => {
        const checkKey = async () => {
             if (window.aistudio?.hasSelectedApiKey) {
                try {
                    const selected = await window.aistudio.hasSelectedApiKey();
                    setIsKeySelected(selected);
                } catch (e) {
                    console.error("Error checking for API key:", e);
                }
            }
        };
        checkKey();
    }, []);

    const hasRefImages = (project.referenceImages?.length ?? 0) > 0;

    const handleDetailsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setProjectDetails({ [e.target.name]: e.target.value });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if ((project.referenceImages?.length ?? 0) >= 3) {
                alert("Bạn chỉ có thể tải lên tối đa 3 ảnh tham chiếu.");
                return;
            }
            setIsUploading(true);
            try {
                const { data, mimeType } = await fileToBase64(file);
                const newRefImages = [...(project.referenceImages ?? []), { data, mimeType }];
                
                // When adding reference images, enforce Veo constraints
                setProjectDetails({
                    referenceImages: newRefImages,
                    model: 'veo-3.1-generate-preview',
                    resolution: '720p',
                    aspectRatio: '16:9',
                });

            } catch (error) {
                console.error("Error converting file to base64", error);
                alert("Lỗi xử lý file.");
            } finally {
                setIsUploading(false);
                // Reset file input value to allow re-uploading the same file
                e.target.value = '';
            }
        }
    };
    
    const removeReferenceImage = (index: number) => {
        const newRefImages = [...(project.referenceImages ?? [])];
        newRefImages.splice(index, 1);
        setProjectDetails({ referenceImages: newRefImages });
    };

    const handleStartImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsUploadingImage(true);
            setGenerationError(null);
            try {
                const { data, mimeType } = await fileToBase64(file);
                setStartImage({ data, mimeType });
            } catch (error) {
                setGenerationError("Lỗi xử lý file ảnh.");
            } finally {
                setIsUploadingImage(false);
                e.target.value = '';
            }
        }
    };

    const handleRemoveStartImage = () => {
        setStartImage(null);
    };

    const handleGenerateVideo = async () => {
        if (!isKeySelected) {
            if (window.aistudio?.openSelectKey) await window.aistudio.openSelectKey();
            setIsKeySelected(true); // Assume success after dialog
            return;
        }
        if (!singlePrompt) {
            setGenerationError("Vui lòng nhập prompt để tạo video.");
            return;
        }

        setIsGenerating(true);
        setGenerationError(null);
        setGeneratedVideoUrl(null);

        try {
            const projectConfig = {
                model: project.model,
                resolution: project.resolution,
                aspectRatio: project.aspectRatio,
            };

            const operation = await generateSingleVideo(projectConfig, singlePrompt, startImage);

            let isDone = false;
            while (!isDone) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                
                const pollResult = await pollVideoOperation(operation.name!);

                if (pollResult.done) {
                    isDone = true;
                    if (pollResult.response) {
                        const videoUri = pollResult.response.generatedVideos[0].video.uri;
                        const videoUrl = `${videoUri}&key=${process.env.API_KEY}`;
                        setGeneratedVideoUrl(videoUrl);
                    } else if (pollResult.error) {
                        throw new Error(`Lỗi API: ${pollResult.error.message}`);
                    } else {
                         throw new Error("Tác vụ hoàn thành nhưng không có phản hồi video.");
                    }
                }
            }
        } catch (err: any) {
            const errorMessage = err.message || 'Đã xảy ra lỗi không xác định trong quá trình tạo video.';
            setGenerationError(errorMessage);
             if (errorMessage.includes("API Key không hợp lệ")) {
                setIsKeySelected(false);
            }
        } finally {
            setIsGenerating(false);
        }
    };


    return (
        <div className="space-y-8 text-gray-300">
            <h2 className="text-2xl font-bold text-white">Điều khiển Nâng cao cho Veo 3.1</h2>

            {/* Model & Quality Settings */}
            <div className="p-6 bg-gray-800 rounded-lg space-y-6">
                <h3 className="text-xl font-semibold text-white">Mô hình & Chất lượng Video</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label htmlFor="model" className="block text-sm font-medium text-gray-400 mb-1">Mô hình Veo</label>
                        <select id="model" name="model" value={project.model} onChange={handleDetailsChange} disabled={hasRefImages} className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed">
                            <option value="veo-3.1-generate-preview">Veo 3.1 (Chất lượng cao)</option>
                            <option value="veo-3.1-fast-generate-preview">Veo 3.1 (Nhanh)</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="resolution" className="block text-sm font-medium text-gray-400 mb-1">Độ phân giải</label>
                        <select id="resolution" name="resolution" value={project.resolution} onChange={handleDetailsChange} disabled={hasRefImages} className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed">
                            <option value="720p">720p</option>
                            <option value="1080p">1080p</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-400 mb-1">Tỷ lệ khung hình</label>
                        <select id="aspectRatio" name="aspectRatio" value={project.aspectRatio} onChange={handleDetailsChange} disabled={hasRefImages} className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed">
                            <option value="16:9">16:9 (Ngang)</option>
                            <option value="9:16">9:16 (Dọc)</option>
                        </select>
                    </div>
                </div>
                 {hasRefImages && (
                    <div className="text-sm text-yellow-300 bg-yellow-900/50 p-3 rounded-md mt-4">
                        <p>Khi sử dụng Ảnh Tham chiếu, các cài đặt mô hình, độ phân giải và tỷ lệ khung hình sẽ được khóa theo yêu cầu của Veo để đảm bảo tính nhất quán.</p>
                    </div>
                )}
            </div>

            {/* Reference Images */}
            <div className="p-6 bg-gray-800 rounded-lg space-y-4">
                <h3 className="text-xl font-semibold text-white">Ảnh Tham chiếu (Cho Toàn bộ Phim)</h3>
                <p className="text-sm text-gray-400">
                    Tải lên tối đa 3 hình ảnh để duy trì tính nhất quán về nhân vật, môi trường hoặc vật phẩm trong các cảnh của bạn. 
                    <span className="font-semibold text-yellow-400"> Lưu ý:</span> Việc này sẽ tắt tính năng liên tục giữa các cảnh (sử dụng khung hình cuối).
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, index) => (
                        <div key={index} className="aspect-video bg-gray-700 rounded-lg flex items-center justify-center relative group">
                            {project.referenceImages?.[index] ? (
                                <>
                                    <img src={`data:${project.referenceImages[index].mimeType};base64,${project.referenceImages[index].data}`} alt={`Reference ${index + 1}`} className="object-cover w-full h-full rounded-lg" />
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button variant="danger" size="small" onClick={() => removeReferenceImage(index)}>
                                            Xóa
                                        </Button>
                                    </div>
                                </>
                            ) : index === (project.referenceImages?.length ?? 0) ? (
                                <div>
                                    <input type="file" id={`ref-img-upload-${index}`} accept="image/png, image/jpeg" className="hidden" onChange={handleFileChange} disabled={isUploading} />
                                    <label htmlFor={`ref-img-upload-${index}`}>
                                        <Button as="span" variant="secondary" className="cursor-pointer" disabled={isUploading}>
                                            <UploadIcon className="h-5 w-5 mr-2" />
                                            {isUploading ? 'Đang tải...' : `Tải ảnh ${index + 1}`}
                                        </Button>
                                    </label>
                                </div>
                            ) : (
                                <div className="text-gray-500">Trống</div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Single Video Generation */}
            <div className="p-6 bg-gray-800 rounded-lg space-y-4">
                <h3 className="text-xl font-semibold text-white">Tạo Video Đơn lẻ (Thử nghiệm)</h3>
                 <div>
                    <label htmlFor="single-prompt" className="block text-sm font-medium text-gray-400 mb-1">Prompt</label>
                    <textarea
                        id="single-prompt"
                        rows={3}
                        className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Ví dụ: Một con mèo phi hành gia đang lướt ván trên vành đai sao Thổ"
                        value={singlePrompt}
                        onChange={(e) => setSinglePrompt(e.target.value)}
                        disabled={isGenerating}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Ảnh Bắt đầu (Tùy chọn)</label>
                    <div className="aspect-video w-full md:w-1/2 lg:w-1/3 bg-gray-700 rounded-lg flex items-center justify-center relative">
                        {startImage ? (
                            <>
                                <img src={`data:${startImage.mimeType};base64,${startImage.data}`} alt="Start frame preview" className="object-cover w-full h-full rounded-lg" />
                                <button onClick={handleRemoveStartImage} className="absolute top-2 right-2 bg-black/50 rounded-full p-1 text-white hover:bg-black/80 transition-colors">
                                    <XIcon className="h-4 w-4" />
                                </button>
                            </>
                        ) : (
                            <div>
                                <input type="file" id="start-img-upload" accept="image/png, image/jpeg" className="hidden" onChange={handleStartImageUpload} disabled={isUploadingImage} />
                                <label htmlFor="start-img-upload">
                                    <Button as="span" variant="secondary" className="cursor-pointer" disabled={isUploadingImage}>
                                        <UploadIcon className="h-5 w-5 mr-2" />
                                        {isUploadingImage ? 'Đang tải...' : 'Tải ảnh lên'}
                                    </Button>
                                </label>
                            </div>
                        )}
                    </div>
                </div>

                <Button onClick={handleGenerateVideo} disabled={isGenerating || !singlePrompt} size="large">
                    {isGenerating ? <><LoadingIcon className="h-5 w-5 mr-2 animate-spin" />Đang tạo...</> : 'Tạo Video'}
                </Button>

                <div className="mt-4 min-h-[4rem]">
                    {isGenerating && (
                        <div className="text-center p-4 bg-gray-700 rounded-lg">
                            <p className="text-lg font-semibold">Đang tạo video của bạn...</p>
                            <p className="text-sm text-gray-400">Quá trình này có thể mất vài phút. Vui lòng giữ tab này mở.</p>
                        </div>
                    )}
                    <ApiErrorDisplay error={generationError} />
                    {generatedVideoUrl && (
                        <div>
                             <h4 className="text-lg font-semibold mb-2 text-white">Kết quả:</h4>
                             <video src={generatedVideoUrl} controls autoPlay muted loop className="w-full rounded-lg aspect-video" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdvancedControlsTab;