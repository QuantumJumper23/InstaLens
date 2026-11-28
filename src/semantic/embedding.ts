import { pipeline, env } from "@huggingface/transformers";

env.backends.onnx.wasm!.wasmPaths = {
    mjs: chrome.runtime.getURL(
        "wasm/ort-wasm-simd-threaded.asyncify.mjs"
    ),
    wasm: chrome.runtime.getURL(
        "wasm/ort-wasm-simd-threaded.asyncify.wasm"
    )
};

env.backends.onnx.wasm!.numThreads = 1;
env.useWasmCache = false;

function loadModel() {
    return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
        device: "wasm",
        dtype: "q8"
    });
}

let modelPromise: ReturnType<typeof loadModel> | undefined;

export async function generateEmbedding(caption: string) {
    const model = await (modelPromise ??= loadModel().catch(error => {
        modelPromise = undefined;
        throw error;
    }));

    const output = await model(caption, {
        pooling: "mean",
        normalize: true
    });

    return Array.from(output.data);
}
