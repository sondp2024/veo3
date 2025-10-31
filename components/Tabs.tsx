

import React from 'react';
// FIX: Imported TabId and corrected the prop types to align with their definitions in types.ts.
import { Tab, TabId } from '../types';

interface TabsComponentProps {
    tabs: Tab[];
    activeTab: TabId;
    setActiveTab: (tab: TabId) => void;
}

const TabsComponent: React.FC<TabsComponentProps> = ({ tabs, activeTab, setActiveTab }) => {
    return (
        <nav>
            <ul className="space-y-2">
                {tabs.map((tab) => (
                    <li key={tab.id}>
                        <button
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-all duration-200 ${
                                activeTab === tab.id
                                    ? 'bg-purple-600 text-white shadow-lg'
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                        >
                            <tab.icon className="h-5 w-5 mr-3" />
                            <span>{tab.name}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default TabsComponent;