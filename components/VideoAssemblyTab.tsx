import React, { useState, useEffect } from 'react';
import { useProjectStore } from '../store/projectStore';
import { PlayIcon } from './icons';

const VideoAssemblyTab = () => {
    const { project } = useProjectStore();
    const completedScenes = project.scenes.filter(s => s.status === 'completed' && s.videoUrl);
    const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
    const [videoSrc, setVideoSrc] = useState<string | null>(null);

    useEffect(() => {
        if (completedScenes.length > 0 && currentSceneIndex < completedScenes.length) {
            setVideoSrc(completedScenes[currentSceneIndex].videoUrl);
        } else {
            setVideoSrc(null);
        }
    }, [completedScenes, currentSceneIndex]);

    const handleSceneClick = (index: number) => {
        setCurrentSceneIndex(index);
    };
    
    const handleVideoEnded = () => {
        if (currentSceneIndex < completedScenes.length - 1) {
            setCurrentSceneIndex(currentSceneIndex + 1);
        }
    };

    return (
        <div className="space-y-8 text-gray-300">
            <h2 className="text-2xl font-bold text-white">Dựng Phim & Xem trước</h2>
            
             <div className="p-4 bg-gray-800 rounded-lg">
                <p className="text-center text-yellow-300 text-sm">Chức năng ghép và chỉnh sửa dòng thời gian đầy đủ sẽ sớm ra mắt! Dưới đây là bản xem trước của các cảnh đã hoàn thành.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-grow lg:w-2/3">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden sticky top-8">
                        {videoSrc ? (
                            <video 
                                key={videoSrc} // key is important to re-mount video element on src change
                                src={videoSrc} 
                                controls 
                                autoPlay
                                onEnded={handleVideoEnded}
                                className="w-full h-full" 
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <p className="text-gray-500">Chưa có cảnh nào để xem trước.</p>
                            </div>
                        )}
                    </div>
                     <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                        <h3 className="font-semibold text-white">Đang phát: Cảnh {completedScenes[currentSceneIndex]?.id || '-'}</h3>
                        <p className="text-sm text-gray-400 mt-1 truncate">{completedScenes[currentSceneIndex]?.prompt.action || 'Không có mô tả'}</p>
                    </div>
                </div>

                <div className="lg:w-1/h-3 max-h-[75vh] overflow-y-auto pr-2">
                    <h3 className="text-lg font-semibold text-white mb-4">Dòng thời gian</h3>
                    {completedScenes.length > 0 ? (
                        <ul className="space-y-3">
                            {completedScenes.map((scene, index) => (
                                <li key={scene.id}>
                                    <button 
                                        onClick={() => handleSceneClick(index)}
                                        className={`w-full flex items-center gap-4 p-3 rounded-md transition-colors ${index === currentSceneIndex ? 'bg-purple-600/50 ring-2 ring-purple-500' : 'bg-gray-700 hover:bg-gray-600'}`}
                                    >
                                        <div className="flex-shrink-0 w-10 h-10 bg-gray-800 rounded-md flex items-center justify-center font-bold text-white">
                                            {scene.id}
                                        </div>
                                        <div className="text-left flex-grow">
                                            <p className="font-medium text-white truncate">{scene.prompt.action || "Cảnh không có mô tả"}</p>
                                            <p className="text-xs text-gray-400">{scene.timestamp}</p>
                                        </div>
                                        {index === currentSceneIndex && <PlayIcon className="h-5 w-5 text-purple-300 flex-shrink-0" />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400 text-center py-4">Chưa có cảnh nào hoàn thành.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VideoAssemblyTab;
