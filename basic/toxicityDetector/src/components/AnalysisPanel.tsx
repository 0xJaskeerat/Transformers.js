import { MessageSquare, Sparkles, Loader2 } from 'lucide-react';
import type { Comment, ToxicityResult } from '../types/comment.types';
import ResultsDisplay from './ResultsDisplay';

/**
 * AnalysisPanel Component
 * Shows the selected comment and runs analysis
 */
const AnalysisPanel: React.FC<{
    selectedComment: Comment | null;
    onAnalyze: () => void;
    isAnalyzing: boolean;
    result: ToxicityResult | null;
}> = ({ selectedComment, onAnalyze, isAnalyzing, result }) => {
    if (!selectedComment) {
        return (
            <div className="text-center py-12 text-gray-400">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Select a comment card to analyze</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Selected Comment</label>
                <p className="text-gray-800">{selectedComment.text}</p>
            </div>

            <button
                onClick={onAnalyze}
                disabled={isAnalyzing}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
                {isAnalyzing ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-5 h-5" />
                        Run Toxicity Analysis
                    </>
                )}
            </button>

            {result && <ResultsDisplay result={result} />}
        </div>
    );
};

export default AnalysisPanel;