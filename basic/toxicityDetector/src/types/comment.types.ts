/**
 * Represents a single comment from the data source
 */
export interface Comment {
    id: string;
    text: string;
    timestamp: string;
}

/**
 * Classification result for toxicity analysis
 */
export interface ToxicityResult {
    toxic: number;
    appreciative: number;
    neutral: number;
}

/**
 * Application state for comment analysis
 */
export interface AppState {
    mode: 'selection' | 'loaded' | 'analyzed';
    dataSource: 'mock' | 'youtube' | null;
    comments: Comment[];
    selectedComment: Comment | null;
    analysisResults: Map<string, ToxicityResult>;
    isLoading: boolean;
    error: string | null;
}
