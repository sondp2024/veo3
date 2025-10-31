
import React from 'react';
const RetryIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4a14.95 14.95 0 0110.5-4.4 15 15 0 0110.5 10.5M20 20a14.95 14.95 0 01-10.5 4.4 15 15 0 01-10.5-10.5" />
    </svg>
);
export default RetryIcon;
