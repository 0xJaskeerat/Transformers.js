import React, { useState, useCallback } from 'react';
import { MessageSquare, XCircle } from 'lucide-react';

// types
import type { AppState, Comment } from './types/comment.types';

// mock data
import { MOCK_COMMENTS } from './data/mock-comments';

// services
import { youtubeService } from './services/youtube.service';
import { toxicityService } from './services/toxicity.service';

// components
import { AnalysisPanel, CommentCard, DataSourceSelector } from './components';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    mode: 'selection',
    dataSource: null,
    comments: [],
    selectedComment: null,
    analysisResults: new Map(),
    isLoading: false,
    error: null
  });

  const handleSelectMock = useCallback(() => {
    setState(prev => ({
      ...prev,
      mode: 'loaded',
      dataSource: 'mock',
      comments: MOCK_COMMENTS,
      error: null
    }));
  }, []);

  const handleSelectYouTube = useCallback(async (url: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const comments = await youtubeService.fetchComments(url);
      setState(prev => ({
        ...prev,
        mode: 'loaded',
        dataSource: 'youtube',
        comments,
        isLoading: false
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch comments',
        isLoading: false
      }));
    }
  }, []);

  const handleSelectComment = useCallback((comment: Comment) => {
    setState(prev => ({
      ...prev,
      selectedComment: comment,
      mode: 'analyzed'
    }));
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!state.selectedComment) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await toxicityService.analyze(state.selectedComment.text);
      console.log("output from new ", modelOutput);

      setState(prev => ({
        ...prev,
        analysisResults: new Map(prev.analysisResults).set(prev.selectedComment!.id, result),
        isLoading: false
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Analysis failed',
        isLoading: false
      }));
    }
  }, [state.selectedComment]);

  const handleReset = useCallback(() => {
    setState({
      mode: 'selection',
      dataSource: null,
      comments: [],
      selectedComment: null,
      analysisResults: new Map(),
      isLoading: false,
      error: null
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <MessageSquare className="w-10 h-10 text-purple-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Toxic Comment Detector
            </h1>
          </div>
          <p className="text-gray-600">
            AI-powered sentiment analysis running entirely in your browser
          </p>
        </div>

        {/* Error Display */}
        {state.error && (
          <div className="max-w-3xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-red-700">{state.error}</p>
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-xl p-8">
          {state.mode === 'selection' && (
            <DataSourceSelector
              onSelectMock={handleSelectMock}
              onSelectYouTube={handleSelectYouTube}
              isLoading={state.isLoading}
            />
          )}

          {(state.mode === 'loaded' || state.mode === 'analyzed') && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                  {state.dataSource === 'mock' ? '📦 Mock Comments' : '▶️ YouTube Comments'}
                </h2>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Change Source
                </button>
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                {/* Comments List */}
                <div className="lg:col-span-2 space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  {state.comments.map((comment) => (
                    <CommentCard
                      key={comment.id}
                      comment={comment}
                      isSelected={state.selectedComment?.id === comment.id}
                      onSelect={() => handleSelectComment(comment)}
                      hasAnalysis={state.analysisResults.has(comment.id)}
                      analysisResult={state.analysisResults.get(comment.id)}
                    />
                  ))}
                </div>

                {/* Analysis Panel */}
                <div className="lg:col-span-1">
                  <div className="sticky top-6">
                    <AnalysisPanel
                      selectedComment={state.selectedComment}
                      onAnalyze={handleAnalyze}
                      isAnalyzing={state.isLoading}
                      result={state.selectedComment ? state.analysisResults.get(state.selectedComment.id) || null : null}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Powered by Transformers.js • BERT Multilingual Sentiment Model</p>
          <p className="mt-1">All processing happens locally in your browser</p>
        </div>
      </div>
    </div>
  );
};

export default App;