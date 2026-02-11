import { pipeline, env, TextClassificationOutput } from '@huggingface/transformers';

// Configure to use remote models (not local cache)
env.useBrowserCache = false;
env.allowLocalModels = false;

// Allocate pipeline - Xenova/toxic-bert for toxicity detection
const pipe = await pipeline('text-classification', 'Xenova/toxic-bert');

// Run inference
const modelOutput: TextClassificationOutput | TextClassificationOutput[] = await pipe('shame on you!');

export default modelOutput