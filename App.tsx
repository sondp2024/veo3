import React, { useEffect } from 'react';
import { useProjectStore } from './store/projectStore';
import { Tab, TabId } from './types';
import TabsComponent from './components/Tabs';
import ProjectSetupTab from './components/ProjectSetupTab';
import ScriptPlanningTab from './components/ScriptPlanningTab';
import VideoGenerationTab from './components/VideoGenerationTab';
import AdvancedControlsTab from './components/AdvancedControlsTab';
import VideoAssemblyTab from './components/VideoAssemblyTab';
import ExportTab from './components/ExportTab';
import { ProjectIcon, ScriptIcon, VideoIcon, AssemblyIcon, ExportIcon, AdvancedIcon } from './components/icons';

const App = () => {
    const { loadProjectFromLocal } = useProjectStore();
    const [activeTab, setActiveTab] = React.useState<TabId>('project');

    useEffect(() => {
        // Try to load a project from local storage when the app starts
        loadProjectFromLocal();
    }, [loadProjectFromLocal]);


    const tabs: Tab[] = [
        { id: 'project', name: 'Thiết lập', icon: ProjectIcon },
        { id: 'script', name: 'Kịch bản', icon: ScriptIcon },
        { id: 'generation', name: 'Sản xuất', icon: VideoIcon },
        { id: 'advanced', name: 'Điều khiển Nâng cao', icon: AdvancedIcon },
        { id: 'assembly', name: 'Dựng Phim', icon: AssemblyIcon },
        { id: 'export', name: 'Xuất File', icon: ExportIcon },
    ];

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'project':
                return <ProjectSetupTab />;
            case 'script':
                return <ScriptPlanningTab />;
            case 'generation':
                return <VideoGenerationTab />;
            case 'advanced':
                return <AdvancedControlsTab />;
            case 'assembly':
                return <VideoAssemblyTab />;
            case 'export':
                return <ExportTab />;
            default:
                return null;
        }
    };

    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans">
            <div className="flex">
                <aside className="w-64 bg-gray-800/50 p-6 border-r border-gray-700/50 min-h-screen">
                    <header className="mb-10">
                         <h1 className="text-2xl font-bold text-center">
                            <span className="text-purple-400">V</span>eo<span className="text-purple-400">S</span>tudio
                        </h1>
                        <p className="text-center text-xs text-gray-400 mt-1">AI Video Production Assistant</p>
                    </header>
                    <TabsComponent tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
                </aside>
                <main className="flex-1 p-8 overflow-y-auto" style={{ maxHeight: '100vh' }}>
                    {renderActiveTab()}
                </main>
            </div>
        </div>
    );
};

export default App;