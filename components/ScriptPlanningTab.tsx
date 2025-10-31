import React, { useState, useEffect } from 'react';
import { useProjectStore } from '../store/projectStore';
import Button from './Button';
import { generateScript } from '../services/geminiService';
import { LoadingIcon } from './icons';
import ApiErrorDisplay from './ApiErrorDisplay';
import { SHOT_TYPES, LIGHTING_STYLES, CAMERA_MOVEMENTS } from '../constants';
// FIX: Centralized window.aistudio type declaration in types.ts to resolve conflicts.
import { StructuredPrompt } from '../types';

const ScriptPlanningTab = () => {
    const { project, updateScene, setDuration } = useProjectStore();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isKeySelected, setIsKeySelected] = useState(false);
    const [isCheckingKey, setIsCheckingKey] = useState(true);

     useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio?.hasSelectedApiKey) {
                try {
                    const selected = await window.aistudio.hasSelectedApiKey();
                    setIsKeySelected(selected);
                } catch (e) {
                    console.error("Error checking for API key in script tab:", e);
                }
            }
            setIsCheckingKey(false);
        };
        checkKey();
    }, []);

    const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDuration = parseInt(e.target.value, 10);
        if (!isNaN(newDuration) && newDuration > 0) {
            setDuration(newDuration);
        }
    };

    const handleGenerateScript = async () => {
        if (!isKeySelected) {
            setError("Vui lòng chọn API Key của bạn trong tab 'Sản xuất' trước.");
             if (window.aistudio?.openSelectKey) {
                try {
                    await window.aistudio.openSelectKey();
                    setIsKeySelected(true);
                    setError(null); // Clear error after selection
                } catch (e) {
                     setError("Không thể mở hộp thoại chọn API key.");
                }
            }
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            // Pass a subset of the project object to avoid sending sensitive or large data
            const projectDetails = {
                title: project.title,
                description: project.description,
                genre: project.genre,
                style: project.style,
                colorGrading: project.colorGrading,
                language: project.language,
                duration: project.duration,
                sceneCount: project.sceneCount,
            };

            const resultJson = await generateScript(projectDetails);
            
            // The service now returns clean JSON thanks to responseSchema
            const result = JSON.parse(resultJson);
            
            if (result.scenes && Array.isArray(result.scenes)) {
                 result.scenes.forEach((scene: { prompt: string }, index: number) => {
                    if (index < project.scenes.length) {
                        updateScene(project.scenes[index].id, { 
                            prompt: {
                                ...project.scenes[index].prompt, // Keep existing structured values
                                action: scene.prompt // Update the main action
                            } 
                        });
                    }
                });
            } else {
                throw new Error("AI không trả về mảng 'scenes' như mong đợi.");
            }

        } catch (err) {
            console.error("Error generating or parsing script:", err);
            const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định khi tạo kịch bản.';
            setError(errorMessage);
            if (errorMessage.includes("API Key không hợp lệ")) {
                setIsKeySelected(false);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handlePromptChange = (sceneId: number, field: keyof StructuredPrompt, value: string) => {
        const scene = project.scenes.find(s => s.id === sceneId);
        if(scene){
            const newPrompt = { ...scene.prompt, [field]: value };
            updateScene(sceneId, { prompt: newPrompt });
        }
    };

    return (
        <div className="space-y-8 text-gray-300">
            <div className="flex justify-between items-center flex-wrap gap-4 p-4 bg-gray-800 rounded-lg">
                <h2 className="text-2xl font-bold text-white w-full sm:w-auto">Kịch bản</h2>
                
                <div className="flex items-center gap-4 bg-gray-900 p-2 rounded-lg flex-grow sm:flex-grow-0">
                    <div>
                        <label htmlFor="duration" className="text-sm font-medium text-gray-400 block mb-1">Thời lượng (giây)</label>
                        <input
                            type="number"
                            id="duration"
                            name="duration"
                            value={project.duration}
                            onChange={handleDurationChange}
                            className="w-28 bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500 p-2"
                        />
                    </div>
                    <div>
                         <p className="text-sm font-medium text-gray-400 mb-1">Số lượng cảnh</p>
                         <p className="text-lg font-bold text-white bg-gray-700 p-2 rounded-md text-center h-[42px] flex items-center justify-center">{project.sceneCount}</p>
                    </div>
                </div>

                <Button onClick={handleGenerateScript} disabled={isLoading || isCheckingKey} className="w-full sm:w-auto" title={!isKeySelected ? "Vui lòng chọn API Key để tiếp tục" : ""}>
                    {isLoading ? <><LoadingIcon className="h-5 w-5 mr-2 animate-spin" /> Đang tạo...</> : 'Tạo Kịch bản với AI'}
                </Button>
            </div>

            <ApiErrorDisplay error={error} />
            
            <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
                {project.scenes.map(scene => (
                    <div key={scene.id} className="p-4 bg-gray-800 rounded-lg space-y-3">
                        <h3 className="font-semibold text-white">Cảnh {scene.id} <span className="text-gray-400 font-normal text-sm">({scene.timestamp})</span></h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                           <select value={scene.prompt.shotType} onChange={(e) => handlePromptChange(scene.id, 'shotType', e.target.value)} className="bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500">
                               {SHOT_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                           </select>
                           <select value={scene.prompt.lighting} onChange={(e) => handlePromptChange(scene.id, 'lighting', e.target.value)} className="bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500">
                               {LIGHTING_STYLES.map(l => <option key={l} value={l}>{l}</option>)}
                           </select>
                           <select value={scene.prompt.cameraMovement} onChange={(e) => handlePromptChange(scene.id, 'cameraMovement', e.target.value)} className="bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500">
                               {CAMERA_MOVEMENTS.map(m => <option key={m} value={m}>{m}</option>)}
                           </select>
                        </div>

                        <textarea
                            value={scene.prompt.action}
                            onChange={(e) => handlePromptChange(scene.id, 'action', e.target.value)}
                            rows={3}
                            placeholder="Mô tả hành động, bối cảnh và cảm xúc của cảnh..."
                            className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ScriptPlanningTab;