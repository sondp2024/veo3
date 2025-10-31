import React from 'react';
import { useProjectStore } from '../store/projectStore';
import Button from './Button';
import { DownloadIcon } from './icons';
import { combineVideos, downloadBlob } from '../utils/videoUtils';

const ExportTab = () => {
    const { project } = useProjectStore();
    const completedScenes = project.scenes.filter(s => s.status === 'completed' && s.videoUrl);

    const handleDownloadAll = async () => {
        // This is a placeholder for now. Real implementation is complex.
        await combineVideos(completedScenes);
    };

    const handleDownloadScene = async (sceneId: number) => {
        const scene = completedScenes.find(s => s.id === sceneId);
        if (scene && scene.videoUrl) {
            try {
                const response = await fetch(scene.videoUrl);
                const blob = await response.blob();
                downloadBlob(blob, `${project.title}_Scene_${scene.id}.mp4`);
            } catch (error) {
                console.error("Lỗi tải cảnh phim:", error);
                alert("Không thể tải video cho cảnh này.");
            }
        }
    };

    return (
        <div className="space-y-8 text-gray-300">
            <h2 className="text-2xl font-bold text-white">Xuất File</h2>

            <div className="p-6 bg-gray-800 rounded-lg text-center">
                <h3 className="text-xl font-semibold text-white mb-2">{project.title}</h3>
                <p className="text-gray-400 mb-6">{completedScenes.length} / {project.sceneCount} cảnh đã hoàn thành.</p>
                <Button onClick={handleDownloadAll} size="large" disabled={completedScenes.length === 0}>
                    <DownloadIcon className="h-5 w-5 mr-2" />
                    Tải Toàn bộ Phim
                </Button>
                <p className="text-xs text-gray-500 mt-2">(Chức năng ghép phim chưa khả dụng)</p>
            </div>

            <div className="p-6 bg-gray-800 rounded-lg">
                <h3 className="text-xl font-semibold text-white mb-4">Tải từng Cảnh phim</h3>
                {completedScenes.length > 0 ? (
                    <ul className="space-y-3 max-h-60 overflow-y-auto">
                        {completedScenes.map(scene => (
                            <li key={scene.id} className="flex items-center justify-between bg-gray-700 p-3 rounded-md">
                                <div>
                                    <span className="font-medium text-white">Cảnh {scene.id}</span>
                                    {/* FIX: Changed scene.prompt to scene.prompt.action to display the scene description correctly. */}
                                    <p className="text-sm text-gray-400 truncate w-96">{scene.prompt.action}</p>
                                </div>
                                <Button variant="secondary" size="small" onClick={() => handleDownloadScene(scene.id)}>
                                    <DownloadIcon className="h-4 w-4" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-400 text-center">Chưa có cảnh nào hoàn thành để tải về.</p>
                )}
            </div>
        </div>
    );
};

export default ExportTab;