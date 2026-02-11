import { useEffect, useState, useRef } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

// components
import { LanguageSelector, Progress } from './components';

function App() {

  // model loading
  const [modelState, setModelState] = useState({
    loaded: null,
    disabled: false,
    progress: []
  })

  // inputs and outputs
  const [state, setState] = useState({
    input: '',
    sourceLang: 'eng_Latn',
    targetLang: 'fra_Latn',
    output: ''
  })

  // reference to the worker object
  const webWorker = useRef(null);


  useEffect(() => {

    webWorker.current ??= new Worker(new URL('./worker.js', import.meta.url), {
      type: 'module'
    })

    const onMessageReceived = (e) => {
      switch (e.data.status) {
        case 'initiate':
          // Model file start load: add a new progress item to the list.
          setModelState(prev => ({
            ...prev,
            loaded: false,
            disabled: true,
            progress: [...prev.progress, e.data]
          }));
          break;

        case 'progress':
          // Model file progress: update one of the progress items.
          setModelState(prev => ({
            ...prev,
            progress: prev.progress.map(item => {
              if (item.file === e.data.file) {
                return { ...item, progress: e.data.progress }
              }
              return item;
            })
          }));
          break;

        case 'done':
          // Model file loaded: remove the progress item from the list.
          setModelState(prev => ({
            ...prev,
            progress: prev.progress.filter(item => item.file !== e.data.file)
          }));
          break;

        case 'ready':
          // Pipeline ready: the worker is ready to accept messages.
          setModelState(prev => ({
            ...prev,
            loaded: true,
            disabled: false
          }));
          break;

        case 'update':
          // Generation update: update the output text.
          setState(prev => ({
            ...prev,
            output: prev.output + e.data.output
          }));
          break;

        case 'complete':
          // Generation complete: re-enable the "Translate" button
          setModelState(prev => ({
            ...prev,
            disabled: false
          }));
          break;
      }
    };

    webWorker.current.addEventListener('message', onMessageReceived)

    return () => webWorker.current.removeEventListener('message', onMessageReceived)
  }, [])

  const handleInputChange = (e) => {
    setState((prev) => ({
      ...prev,
      input: e.target.value
    }))
  }

  const handleSourceLanguageChange = (e) => {
    setState((prev) => ({
      ...prev,
      sourceLang: e.target.value
    }))
  }

  const handleTargetLanguageChange = (e) => {
    setState((prev) => ({
      ...prev,
      targetLang: e.target.value,
      output: ''
    }))
  }

  const handleTranslate = () => {
    setModelState(prev => ({
      ...prev,
      disabled: true
    }))
    setState(prev => ({
      ...prev,
      output: ''
    }))

    webWorker.current.postMessage({
      text: state.input,
      src_lang: state.sourceLang,
      tgt_lang: state.targetLang
    })
  }

  return (
    <>
      <h1>Transformers.js</h1>
      <h2>ML-powered multilingual translation in React!</h2>

      <div className='container'>
        <div className='language-container'>
          <LanguageSelector type={"Source"} defaultLanguage={"eng_Latn"} onChange={handleSourceLanguageChange} />
          <LanguageSelector type={"Target"} defaultLanguage={"fra_Latn"} onChange={handleTargetLanguageChange} />
        </div>

        <div className='textbox-container'>
          <textarea value={state.input} rows={3} onChange={handleInputChange}></textarea>
          <textarea value={state.output} rows={3} readOnly></textarea>
        </div>
      </div>

      <button disabled={modelState.disabled} onClick={handleTranslate}>Translate</button>

      <div className='progress-bars-container'>
        {modelState.loaded !== true && (
          <label>Loading models... (only run once)</label>
        )}
        {modelState.progress.map(data => (
          <div key={data.file}>
            <Progress text={data.file} percentage={data.progress} />
          </div>
        ))}
      </div>
    </>
  )

}

export default App
