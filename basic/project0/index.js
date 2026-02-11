import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.0'

// Disable the loading of remote models from the Hugging Face Hub:
env.allowLocalModels = false

// to avoid frezing on the frontend
env.backends.onnx.wasm.proxy = true

// global pipeline
let globalPipe = null;

// html elements
let inputVal = document.getElementById('input')
let btn = document.getElementById('analyzeBtn')
let status = document.getElementById('status')
let output = document.getElementById('output')

// event listeners
button.addEventListener('click' , handleAnalyze)

// functions
const handleAnalyze = async () => {

    const text = inputVal.value.trim()
    if(!text){
        status.textContent = ' Please enter text to analyze...'
    }
    status.textContent = 'Loading model...'
    let loading = false;
    
    try{
        loading = true;
        btn.disabled = true
        
        if(!pipeline){
            globalPipe = await pipeline('sentiment-analysis')

        }
    }catch(error){
        console.error(error)
    }finally{
        console.log("happy");
    }
}
