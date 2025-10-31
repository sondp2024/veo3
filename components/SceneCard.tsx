import React from 'react';
import { useProjectStore } from '../store/projectStore';
import { Scene } from '../types';
import Button from './Button';
import ProgressBar from './ProgressBar';
import Tooltip from './Tooltip';
import { PlayIcon, RetryIcon, LoadingIcon, CheckIcon, ErrorIcon, CopyIcon } from './icons';

interface SceneCardProps {
    scene: Scene;
}

const SceneCard: React.FC<SceneCardProps> = ({ scene }) => {
    const { isQueueActive, generatingSceneId } = useProjectStore();

    const handleCopyPrompt = () => {
        const fullPrompt = [
            scene.prompt.shotType,
            scene.prompt.lighting,
            scene.prompt.cameraMovement,
            scene.prompt.action,
        ].filter(Boolean).join('. ');
        navigator.clipboard.writeText(fullPrompt);
    };

    const effectiveStatus = isQueueActive && scene.status === 'pending' && scene.id !== generatingSceneId ? 'queued' : scene.status;

    const renderStatusIcon = () => {
        switch (effectiveStatus) {
            case 'pending':
                return null; // No icon for pending
            case 'queued':
                return <LoadingIcon className="h-5 w-5 text-gray-500" />;
            case 'generating':
                return <LoadingIcon className="h-5 w-5 animate-spin text-purple-400" />;
            case 'completed':
                return <CheckIcon className="h-5 w-5 text-green-400" />;
            case 'error':
                return <ErrorIcon className="h-5 w-5 text-red-400" />;
            default:
                return null;
        }
    };
    
    const renderActionButton = () => {
        // For simplicity, individual generation is disabled. Queue handles all.
        // A future enhancement could allow adding single scenes to the queue.
        return (
             <Button
                disabled={true}
                size="small"
                className="w-full"
                variant={scene.status === 'error' ? 'danger' : 'secondary'}
                title="Sử dụng Bảng điều khiển Sản xuất để tạo video"
            >
                {
                    {
                        'pending': 'Sẵn sàng trong Hàng đợi',
                        'queued': 'Đang chờ trong Hàng đợi',
                        'generating': 'Đang sản xuất...',
                        'completed': 'Đã hoàn thành',
                        'error': 'Thất bại'
                    }[effectiveStatus]
                }
            </Button>
        )
    }

    return (
        <div className="bg-gray-800 rounded-lg p-4 flex flex-col justify-between space-y-4 shadow-md">
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-white">Cảnh {scene.id} <span className="text-gray-400 font-normal text-sm">({scene.timestamp})</span></h3>
                    <div className="flex items-center space-x-2">
                         <Tooltip text="Sao chép Prompt">
                            <button onClick={handleCopyPrompt} className="text-gray-400 hover:text-white transition-colors">
                                <CopyIcon className="h-4 w-4" />
                            </button>
                        </Tooltip>
                        {renderStatusIcon()}
                    </div>
                </div>
                <p className="text-sm text-gray-300 h-16 overflow-y-auto pr-1">
                    {scene.prompt.action || <span className="text-gray-500">Chưa có kịch bản cho cảnh này.</span>}
                </p>
                {scene.error && <p className="text-xs text-red-400 mt-2">{scene.error}</p>}
            </div>

            <div className="space-y-2">
                 {scene.status === 'generating' && <ProgressBar progress={scene.progress} />}
                 {renderActionButton()}
            </div>
        </div>
    );
};

export default SceneCard;
