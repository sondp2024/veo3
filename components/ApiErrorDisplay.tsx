import React from 'react';

interface ApiErrorDisplayProps {
    error: string | null;
    className?: string;
}

const ApiErrorDisplay: React.FC<ApiErrorDisplayProps> = ({ error, className = '' }) => {
    if (!error) return null;

    const isQuotaError = error.includes("hạn ngạch");

    return (
        <div className={`text-center text-red-400 mt-4 ${className}`}>
            <p>{error}</p>
            {isQuotaError && (
                 <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-sm text-purple-300 underline hover:text-purple-200 mt-2 inline-block"
                >
                    Kiểm tra Thanh toán & Hạn ngạch
                </a>
            )}
        </div>
    );
};

export default ApiErrorDisplay;
