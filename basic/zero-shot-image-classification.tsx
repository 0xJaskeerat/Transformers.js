import React, { useState, useRef, useCallback } from 'react';
import { Upload, ImageIcon, Sparkles, Loader2, X, AlertCircle } from 'lucide-react';

/**
 * Zero-Shot Image Classification Application
 * 
 * Architecture: Feature-based modular React application
 * - /components: Reusable UI components
 * - /features: Feature-specific logic and components
 * - /services: External service integrations (ML models)
 * - /hooks: Custom React hooks for state management
 * - /types: TypeScript type definitions
 * - /utils: Helper functions and utilities
 */

// ============================================================================
// TYPE DEFINITIONS (/src/types/classification.types.ts)
// ============================================================================

/**
 * Represents a single classification result with confidence score
 */
interface ClassificationResult {
  label: string;
  score: number;
}

/**
 * Application state for the classification feature
 */
interface ClassificationState {
  imageUrl: string | null;
  labels: string[];
  results: ClassificationResult[];
  isProcessing: boolean;
  error: string | null;
}

/**
 * Props for the ImageUploader component
 */
interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  disabled?: boolean;
}

/**
 * Props for the ResultsDisplay component
 */
interface ResultsDisplayProps {
  results: ClassificationResult[];
  imageUrl: string | null;
}

// ============================================================================
// SERVICES (/src/services/classification.service.ts)
// ============================================================================

/**
 * ClassificationService handles all ML model interactions
 * Uses Transformers.js for zero-shot image classification
 */
class ClassificationService {
  private pipeline: any = null;
  private isInitialized: boolean = false;

  /**
   * Initializes the CLIP model pipeline
   * @returns Promise that resolves when model is loaded
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Dynamically import transformers.js to avoid bundling issues
      const { pipeline } = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
      
      // Initialize zero-shot image classification pipeline
      this.pipeline = await pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32');
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize classification model:', error);
      throw new Error('Failed to load AI model. Please refresh and try again.');
    }
  }

  /**
   * Classifies an image against provided labels
   * @param imageUrl - URL or data URL of the image
   * @param labels - Array of candidate labels for classification
   * @returns Promise resolving to classification results
   */
  async classify(imageUrl: string, labels: string[]): Promise<ClassificationResult[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const results = await this.pipeline(imageUrl, labels);
      
      // Sort by score descending and ensure proper typing
      return results
        .sort((a: any, b: any) => b.score - a.score)
        .map((result: any) => ({
          label: result.label,
          score: result.score
        }));
    } catch (error) {
      console.error('Classification failed:', error);
      throw new Error('Failed to classify image. Please try again.');
    }
  }

  /**
   * Checks if the service is ready for classification
   */
  isReady(): boolean {
    return this.isInitialized;
  }
}

// Singleton instance
const classificationService = new ClassificationService();

// ============================================================================
// CUSTOM HOOKS (/src/hooks/useImageClassification.ts)
// ============================================================================

/**
 * Custom hook for managing image classification state and operations
 * Encapsulates business logic and state management
 */
const useImageClassification = () => {
  const [state, setState] = useState<ClassificationState>({
    imageUrl: null,
    labels: ['dog', 'cat', 'bird', 'car', 'tree'],
    results: [],
    isProcessing: false,
    error: null
  });

  /**
   * Handles image file selection and preview
   */
  const handleImageSelect = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setState(prev => ({
        ...prev,
        imageUrl: e.target?.result as string,
        results: [],
        error: null
      }));
    };
    reader.readAsDataURL(file);
  }, []);

  /**
   * Updates the classification labels
   */
  const updateLabels = useCallback((newLabels: string[]) => {
    setState(prev => ({
      ...prev,
      labels: newLabels,
      results: []
    }));
  }, []);

  /**
   * Performs classification on the current image
   */
  const classify = useCallback(async () => {
    if (!state.imageUrl || state.labels.length === 0) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const results = await classificationService.classify(state.imageUrl, state.labels);
      setState(prev => ({
        ...prev,
        results,
        isProcessing: false
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'An error occurred',
        isProcessing: false
      }));
    }
  }, [state.imageUrl, state.labels]);

  /**
   * Resets the application state
   */
  const reset = useCallback(() => {
    setState({
      imageUrl: null,
      labels: ['dog', 'cat', 'bird', 'car', 'tree'],
      results: [],
      isProcessing: false,
      error: null
    });
  }, []);

  return {
    ...state,
    handleImageSelect,
    updateLabels,
    classify,
    reset
  };
};

// ============================================================================
// COMPONENTS (/src/components/)
// ============================================================================

/**
 * ImageUploader Component
 * Handles image upload via file input or drag-and-drop
 */
const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, disabled = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onImageSelect(file);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
        isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && fileInputRef.current?.click()}
    >
      <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
      <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
      <p className="text-sm text-gray-400">PNG, JPG, WEBP up to 10MB</p>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />
    </div>
  );
};

/**
 * LabelInput Component
 * Manages the input and display of classification labels
 */
const LabelInput: React.FC<{
  labels: string[];
  onLabelsChange: (labels: string[]) => void;
  disabled?: boolean;
}> = ({ labels, onLabelsChange, disabled = false }) => {
  const [input, setInput] = useState('');

  const addLabel = () => {
    const trimmed = input.trim();
    if (trimmed && !labels.includes(trimmed)) {
      onLabelsChange([...labels, trimmed]);
      setInput('');
    }
  };

  const removeLabel = (label: string) => {
    onLabelsChange(labels.filter(l => l !== label));
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addLabel()}
          placeholder="Add a label (e.g., 'sunset', 'laptop')"
          disabled={disabled}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
        />
        <button
          onClick={addLabel}
          disabled={disabled || !input.trim()}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Add
        </button>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {labels.map((label) => (
          <span
            key={label}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
          >
            {label}
            {!disabled && (
              <X
                className="w-4 h-4 cursor-pointer hover:text-blue-900"
                onClick={() => removeLabel(label)}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
};

/**
 * ResultsDisplay Component
 * Renders classification results with confidence scores
 */
const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, imageUrl }) => {
  if (results.length === 0) return null;

  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-yellow-500" />
        Classification Results
      </h3>
      
      <div className="grid md:grid-cols-2 gap-6">
        {imageUrl && (
          <div className="border rounded-lg overflow-hidden">
            <img src={imageUrl} alt="Classified" className="w-full h-64 object-cover" />
          </div>
        )}
        
        <div className="space-y-3">
          {results.map((result, index) => (
            <div key={result.label} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium capitalize">{result.label}</span>
                <span className="text-gray-600">{(result.score * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    index === 0 ? 'bg-green-500' : index === 1 ? 'bg-blue-500' : 'bg-gray-400'
                  }`}
                  style={{ width: `${result.score * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * ErrorDisplay Component
 * Shows error messages with appropriate styling
 */
const ErrorDisplay: React.FC<{ error: string }> = ({ error }) => (
  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
    <p className="text-red-700">{error}</p>
  </div>
);

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

/**
 * App Component
 * Main application container orchestrating all features
 */
const App: React.FC = () => {
  const {
    imageUrl,
    labels,
    results,
    isProcessing,
    error,
    handleImageSelect,
    updateLabels,
    classify,
    reset
  } = useImageClassification();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <ImageIcon className="w-8 h-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Zero-Shot Classifier</h1>
          </div>
          <p className="text-gray-600">
            Upload any image and define your own categories. AI runs entirely in your browser!
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          {/* Image Upload Section */}
          {!imageUrl ? (
            <ImageUploader onImageSelect={handleImageSelect} disabled={isProcessing} />
          ) : (
            <div className="relative">
              <img src={imageUrl} alt="Selected" className="w-full h-64 object-cover rounded-lg" />
              <button
                onClick={reset}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Label Input Section */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Define Categories</h3>
            <LabelInput
              labels={labels}
              onLabelsChange={updateLabels}
              disabled={isProcessing}
            />
          </div>

          {/* Classify Button */}
          {imageUrl && labels.length > 0 && (
            <button
              onClick={classify}
              disabled={isProcessing}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Classifying...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Classify Image
                </>
              )}
            </button>
          )}

          {/* Error Display */}
          {error && <ErrorDisplay error={error} />}

          {/* Results Display */}
          <ResultsDisplay results={results} imageUrl={imageUrl} />
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Powered by Transformers.js • Running CLIP model locally in your browser</p>
          <p className="mt-1">No data leaves your device • Works offline after first load</p>
        </div>
      </div>
    </div>
  );
};

export default App;