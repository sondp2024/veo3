import React from 'react';

// From App.tsx
export type TabId = 'project' | 'script' | 'generation' | 'advanced' | 'assembly' | 'export';

export interface Tab {
    id: TabId;
    name: string;
    icon: React.FC<{ className?: string }>;
}

// From ScriptPlanningTab.tsx & SceneCard.tsx
export interface StructuredPrompt {
    action: string;
    shotType: string;
    lighting: string;
    cameraMovement: string;
}

export type SceneStatus = 'pending' | 'queued' | 'generating' | 'completed' | 'error';

export interface Scene {
    id: number;
    prompt: StructuredPrompt;
    status: SceneStatus;
    progress: number;
    videoUrl: string | null;
    operationName: string | null;
    error: string | null;
    timestamp: string; // e.g., "00:00 - 00:08"
}

// Main project structure
export interface Project {
    title: string;
    description: string;
    genre: string;
    style: string;
    colorGrading: string;
    language: string;
    duration: number; // in seconds
    sceneCount: number;
    scenes: Scene[];
    // Advanced controls
    model: string;
    resolution: string;
    aspectRatio: string;
    referenceImages: Array<{ data: string; mimeType: string; }>;
}

// For Gemini Service
export interface ScriptScene {
    prompt: string;
}

export interface ScriptGenerationResult {
    scenes: ScriptScene[];
}

// FIX: Moved the AIStudio interface into the global scope to resolve
// subsequent property declaration errors.
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        aistudio?: AIStudio;
    }
}
