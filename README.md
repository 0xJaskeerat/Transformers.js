# Transformers.js

TensorFlow.js has a lot of models 
But there are many new techniques, architectures and capabilities and models that can't run in browser with Tensorflow.js 
but is possible with Transformers.js

Why JavaScript ? when python is suggested for ML
--- the only reason , people have worked soo hard to do this research , how can I show that in a really great way on the browsewr

the ML model will be running the browser without any cloud server, no API key 
Capabilities will be limited , but still

Let's see Pipeline API

do some research about the model
1. who trained the model
2. what data this is trained on 

------------------------

Transformers.js lets your run AI models on the browser and also on the server using Node.js
Uses the ONNX Runtime under the hood and WebGPU for superfast low latency processing without sending date to remote server

How does it work ?
1. Take a pre-trained model , convert it from formats like [ pytorch , jex , tensorflow etc. ] to [ ONNX ---> Open Neural Network Exchange ]
2. Behind the scenes uses ONNX Runtime to run the model either in WebAssembly on CPU, WebGPU on GPU or WebNN on CPU/ GPU/ NougatImageProcessor

Quantization - compressing the model to make it smaller and reduce the precision ,lower the bandwidth for lower consumption at runtime

WebGPU is a new standard for GPU computing -- a successor of WebGL
1. Modern API for accelerated graphics and compute
2. Better compatibility with modern GPUs
3. General purpose GPU computations ( great for ML )

