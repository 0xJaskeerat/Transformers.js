import { Loader2, Database, Youtube } from 'lucide-react';
import { useState } from 'react';

/*
 * DataSourceSelector Component
 * Allows user to choose between mock data or YouTube API
 */
const DataSourceSelector: React.FC<{
    onSelectMock: () => void;
    onSelectYouTube: (url: string) => void;
    isLoading: boolean;
}> = ({ onSelectMock, onSelectYouTube, isLoading }) => {
    const [youtubeUrl, setYoutubeUrl] = useState('');

    const handleYouTubeSubmit = () => {
        if (youtubeUrl.trim()) {
            onSelectYouTube(youtubeUrl.trim());
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">Choose Your Data Source</h2>
                <p className="text-gray-600">Select how you want to load comments for analysis</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Mock Data Option */}
                <button
                    onClick={onSelectMock}
                    disabled={isLoading}
                    className="p-6 border-2 border-blue-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-left group"
                >
                    <Database className="w-12 h-12 text-blue-600 mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-xl font-semibold mb-2">Use Preloaded Data</h3>
                    <p className="text-gray-600 text-sm">
                        Quick demo with 20 sample comments. Perfect for testing the analysis instantly.
                    </p>
                </button>

                {/* YouTube Live Data */}
                <div className="p-6 border-2 border-purple-200 rounded-xl">
                    <Youtube className="w-12 h-12 text-purple-600 mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Use Live YouTube Data</h3>
                    <p className="text-gray-600 text-sm mb-4">
                        Fetch real comments from any public YouTube video.
                    </p>
                    <div className="space-y-2">
                        <input
                            type="text"
                            value={youtubeUrl}
                            onChange={(e) => setYoutubeUrl(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleYouTubeSubmit()}
                            placeholder="Paste YouTube video URL..."
                            disabled={isLoading}
                            className="w-full px-4 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100"
                        />
                        <button
                            onClick={handleYouTubeSubmit}
                            disabled={isLoading || !youtubeUrl.trim()}
                            className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Loading...
                                </>
                            ) : (
                                'Fetch Comments'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataSourceSelector