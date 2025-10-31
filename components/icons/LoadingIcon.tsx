
import React from 'react';
const LoadingIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v3m0 12v3m9-9h-3m-12 0H3m16.636-7.364l-2.121 2.121M6.485 17.515l2.121-2.121m10.03-8.03l-2.121 2.121M8.515 15.485l-2.121 2.121" />
    </svg>
);
export default LoadingIcon;
