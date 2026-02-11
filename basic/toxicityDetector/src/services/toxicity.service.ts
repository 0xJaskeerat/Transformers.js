/**
 * ToxicityService handles toxicity detection using Transformers.js
 * Uses toxic-bert model for accurate toxicity classification
 * Official docs: https://huggingface.co/Xenova/toxic-bert
 */
import { pipeline, env } from '@xenova/transformers';

// CRITICAL: Disable local model loading
env.allowLocalModels = false;
env.backends.onnx.wasm.proxy = true;

// Type for analysis results
interface ToxicityResult {
    toxic: number;
    appreciative: number;
    neutral: number;
}

class ToxicityService {
    private toxicClassifier: any = null;
    private sentimentClassifier: any = null;
    private isInitialized: boolean = false;

    /**
     * Initializes the toxicity detection pipeline
     * Uses Xenova/toxic-bert as per official HuggingFace documentation
     */
    async initialize(): Promise<void> {
        if (this.isInitialized) return;

        try {
            console.log('Loading toxicity model... (first load may take 30-60s)');

            // Initialize toxic-bert for toxicity detection
            // Using the exact pattern from https://huggingface.co/Xenova/toxic-bert
            const res = await pipeline('text-classification', 'Xenova/toxic-bert');
            this.toxicClassifier = res

            // Initialize sentiment classifier for positive/neutral detection
            this.sentimentClassifier = await pipeline('sentiment-analysis', 'Xenova/distilbert-base-uncased-finetuned-sst-2-english');

            this.isInitialized = true;
            console.log('Models loaded successfully!');
        } catch (error) {
            console.error('Failed to initialize toxicity model:', error);
            throw new Error('Failed to load AI model. Please refresh and try again.');
        }
    }

    /**
     * Analyzes comment toxicity and returns categorized scores
     * Combines toxicity detection with sentiment analysis for comprehensive results
     */
    async analyze(text: string): Promise<ToxicityResult> {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            // Run toxicity classification
            const toxicResult = await this.toxicClassifier(text);
            console.log("toxix result", toxicResult)

            // Run sentiment analysis
            const sentimentResult = await this.sentimentClassifier(text);
            console.log("sentiment result", sentimentResult)

            // Extract scores
            const isToxic = toxicResult[0].label.toLowerCase() === 'toxic';
            const toxicScore = isToxic ? toxicResult[0].score : (1 - toxicResult[0].score);

            const isPositive = sentimentResult[0].label.toLowerCase() === 'positive';
            const sentimentScore = sentimentResult[0].score;

            // Calculate category scores
            let toxic = 0;
            let appreciative = 0;
            let neutral = 0;

            if (toxicScore > 0.6) {
                // High toxicity detected
                toxic = toxicScore * 100;
                appreciative = (1 - toxicScore) * (isPositive ? 0.5 : 0.2) * 100;
                neutral = (1 - toxicScore) * (isPositive ? 0.2 : 0.5) * 100;
            } else if (isPositive && sentimentScore > 0.7) {
                // Strong positive sentiment
                appreciative = sentimentScore * 100;
                toxic = (1 - sentimentScore) * 0.2 * 100;
                neutral = (1 - sentimentScore) * 0.5 * 100;
            } else {
                // Neutral or mixed
                neutral = 60;
                appreciative = isPositive ? 30 : 15;
                toxic = isPositive ? 10 : 25;
            }

            // Normalize to ensure total is 100%
            const total = toxic + appreciative + neutral;

            return {
                toxic: (toxic / total) * 100,
                appreciative: (appreciative / total) * 100,
                neutral: (neutral / total) * 100
            };
        } catch (error) {
            console.error('Analysis failed:', error);
            throw new Error('Failed to analyze comment. Please try again.');
        }
    }
}

export const toxicityService = new ToxicityService();
