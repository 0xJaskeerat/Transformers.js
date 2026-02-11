import { CheckCircle2 } from 'lucide-react';
import type { Comment, ToxicityResult } from '../types/comment.types';

/**
 * CommentCard Component
 * Displays individual comment with selection capability
 */
const CommentCard: React.FC<{
    comment: Comment;
    isSelected: boolean;
    onSelect: () => void;
    hasAnalysis: boolean;
    analysisResult?: ToxicityResult;
}> = ({ comment, isSelected, onSelect, hasAnalysis, analysisResult }) => {
    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const getTopCategory = () => {
        if (!analysisResult) return null;
        const { toxic, appreciative, neutral } = analysisResult;
        if (toxic > appreciative && toxic > neutral) return { type: 'toxic', value: toxic };
        if (appreciative > toxic && appreciative > neutral) return { type: 'appreciative', value: appreciative };
        return { type: 'neutral', value: neutral };
    };

    const topCategory = getTopCategory();

    return (
        <div
            onClick={onSelect}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${isSelected
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
                }`}
        >
            <div className="flex items-start justify-between mb-2">
                <span className="text-xs text-gray-500">{formatTimestamp(comment.timestamp)}</span>
                {hasAnalysis && topCategory && (
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${topCategory.type === 'toxic' ? 'bg-red-100 text-red-700' :
                        topCategory.type === 'appreciative' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                        }`}>
                        {topCategory.type === 'toxic' ? '🔥 Toxic' : topCategory.type === 'appreciative' ? '✨ Positive' : '➖ Neutral'}
                        {' '}{topCategory.value.toFixed(0)}%
                    </span>
                )}
            </div>
            <p className="text-gray-800 text-sm leading-relaxed">{comment.text}</p>
            {isSelected && (
                <div className="mt-3 flex items-center gap-2 text-blue-600 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Selected for analysis
                </div>
            )}
        </div>
    );
};

export default CommentCard