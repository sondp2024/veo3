
import React from 'react';

interface ProgressBarProps {
    progress: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress }) => {
    const sanitizedProgress = Math.max(0, Math.min(100, progress));

    return (
        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
                className="bg-purple-600 h-4 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${sanitizedProgress}%` }}
            >
             <span className="flex items-center justify-end pr-2 text-xs font-bold text-white h-full">{Math.round(sanitizedProgress)}%</span>
            </div>
        </div>
    );
};

export default ProgressBar;
