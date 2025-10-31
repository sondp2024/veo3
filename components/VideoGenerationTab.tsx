import React, { useState, useEffect } from 'react';
import { useProjectStore } from '../store/projectStore';
import Button from './Button';
import SceneCard from './SceneCard';
import { PlayIcon, PauseIcon, ExternalLinkIcon } from './icons';
import ApiErrorDisplay from './ApiErrorDisplay';
// FIX: The AIStudio type is now globally available via types.ts.

const VideoGenerationTab = () => {
    const { project, startGenerationQueue, stopGenerationQueue, isQueueActive, generatingSceneId } = useProjectStore();
    const [isKeySelected, setIsKeySelected] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    // Check for API key selection on mount and whenever the tab might become active
    useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio?.hasSelectedApiKey) {
                try {
                    const selected = await window.aistudio.hasSelectedApiKey();
                    setIsKeySelected(selected);
                } catch (e) {
                    console.error("Error checking for selected API key:", e);
                    setApiError("Không thể kiểm tra trạng thái API key.");
                }
            }
        };
        checkKey();
        
        // Listen for visibility changes to re-check the key status
        document.addEventListener("visibilitychange", checkKey);
        return () => {
            document.removeEventListener("visibilitychange", checkKey);
        };
    }, []);

    // Effect to catch API key errors from the store
     useEffect(() => {
        const erroredScene = project.scenes.find(s => s.error && s.id === generatingSceneId);
        if (erroredScene?.error) {
            const errorMessage = erroredScene.error;
            setApiError(errorMessage);
             if (errorMessage.includes("API Key không hợp lệ")) {
                setIsKeySelected(false);
            }
        } else {
            setApiError(null);
        }
    }, [project.scenes, generatingSceneId]);

    const handleSelectKey = async () => {
        if (window.aistudio?.openSelectKey) {
            try {
                await window.aistudio.openSelectKey();
                // Assume success and let the next API call verify
                setIsKeySelected(true); 
                setApiError(null);
            } catch (e) {
                console.error("Error opening API key selection:", e);
                setApiError("Không thể mở hộp thoại chọn API key.");
            }
        }
    };

    const handleQueueToggle = () => {
        if (!isKeySelected) {
            handleSelectKey();
            return;
        }
        if (isQueueActive) {
            stopGenerationQueue();
        } else {
            setApiError(null);
            startGenerationQueue();
        }
    };

    const pendingCount = project.scenes.filter(s => s.status === 'pending' || s.status === 'error').length;
    const completedCount = project.scenes.filter(s => s.status === 'completed').length;
    const totalScenes = project.scenes.length;
    const overallProgress = totalScenes > 0 ? (completedCount / totalScenes) * 100 : 0;
    
    return (
        <div className="space-y-8 text-gray-300">
            <div className="p-4 bg-gray-800 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl font-bold text-white">Sản xuất Video</h2>

                {!isKeySelected ? (
                    <div className="text-center sm:text-right">
                        <Button onClick={handleSelectKey} size="medium">
                            Chọn API Key để Bắt đầu
                        </Button>
                         <p className="text-xs text-gray-400 mt-2">
                            Bạn cần chọn API key để sử dụng mô hình Veo. 
                            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-purple-300 ml-1">
                                Thông tin thanh toán
                                <ExternalLinkIcon className="h-3 w-3 inline-block ml-1" />
                            </a>
                        </p>
                    </div>
                ) : (
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-sm font-medium text-white">{completedCount} / {totalScenes} cảnh</p>
                            <p className="text-xs text-gray-400">Hoàn thành</p>
                        </div>
                        <Button onClick={handleQueueToggle} size="large" disabled={(pendingCount === 0 && !isQueueActive) || !isKeySelected}>
                            {isQueueActive ? (
                                <><PauseIcon className="h-5 w-5 mr-2" /> Dừng</>
                            ) : (
                                <><PlayIcon className="h-5 w-5 mr-2" /> {completedCount > 0 ? `Tiếp tục (${pendingCount})` : `Bắt đầu Sản xuất (${pendingCount})`} </>
                            )}
                        </Button>
                    </div>
                )}
            </div>

            <ApiErrorDisplay error={apiError} />

             <div className="w-full bg-gray-700 rounded-full h-2.5">
                <div className="bg-purple-600 h-2.5 rounded-full" style={{width: `${overallProgress}%`}}></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[65vh] overflow-y-auto pr-2">
                {project.scenes.map(scene => (
                    <SceneCard key={scene.id} scene={scene} />
                ))}
            </div>
        </div>
    );
};

export default VideoGenerationTab;