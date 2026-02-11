import { pipeline, TextStreamer } from '@huggingface/transformers';

class MyTranslationPipeline {
    static task = 'translation';
    static model = 'Xenova/nllb-200-distilled-600M';
    static instance = null;

    static async getInstance(progress_callback = null) {
        this.instance ??= pipeline(this.task, this.model, { progress_callback });
        return this.instance;
    }
}

// Listen for messages from the main thread
self.addEventListener('message', async (event) => {
    const translator = await MyTranslationPipeline.getInstance(x => {
        self.postMessage(x);
    });

    if (!event.data.text) {
        self.postMessage({ status: 'ready' });
        return;
    }

    // Capture partial output as it streams from the pipeline
    const streamer = new TextStreamer(translator.tokenizer, {
        skip_prompt: true,
        skip_special_tokens: true,
        callback_function: function (text) {
            self.postMessage({
                status: 'update',
                output: text
            });
        }
    });

    // Actually perform the translation
    const output = await translator(event.data.text, {
        tgt_lang: event.data.tgt_lang,
        src_lang: event.data.src_lang,
        streamer,
    });

    // Send the output back to the main thread
    self.postMessage({
        status: 'complete',
        output,
    });
});