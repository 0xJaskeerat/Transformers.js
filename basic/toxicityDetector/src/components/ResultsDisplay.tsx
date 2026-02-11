import type { ToxicityResult } from '../types/comment.types';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
/**
 * ResultsDisplay Component
 * Shows toxicity analysis results
 */
const ResultsDisplay: React.FC<{ result: ToxicityResult }> = ({ result }) => {
    const categories = [
        { name: 'Toxic', value: result.toxic, color: 'red', icon: TrendingDown },
        { name: 'Appreciative', value: result.appreciative, color: 'green', icon: TrendingUp },
        { name: 'Neutral', value: result.neutral, color: 'gray', icon: Minus }
    ];

    const topCategory = categories.reduce((max, cat) => cat.value > max.value ? cat : max);

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                <h3 className="text-lg font-semibold mb-2">Primary Classification</h3>
                <div className="flex items-center justify-center gap-3">
                    <topCategory.icon className={`w-8 h-8 text-${topCategory.color}-600`} />
                    <span className={`text-4xl font-bold text-${topCategory.color}-600`}>
                        {topCategory.value.toFixed(1)}%
                    </span>
                </div>
                <p className="text-gray-600 mt-2">{topCategory.name}</p>
            </div>

            <div className="space-y-4">
                {categories.map((category) => {
                    const Icon = category.icon;
                    return (
                        <div key={category.name} className="space-y-2">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <Icon className={`w-5 h-5 text-${category.color}-600`} />
                                    <span className="font-medium">{category.name}</span>
                                </div>
                                <span className={`text-${category.color}-600 font-semibold`}>
                                    {category.value.toFixed(1)}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                    className={`h-3 rounded-full transition-all duration-500 bg-${category.color}-500`}
                                    style={{ width: `${category.value}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ResultsDisplay