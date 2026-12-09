/**
 * 
 * @param {string} name 
 * @param {Record<string, unknown>} [params={}] 
 */


/** @type {MessagePort} */
let portTo = null;

async function post(name, params = {}) {
    // This function was modified by AI.
    // ai-fix: support messages without a payload
    if (portTo != null) {
        portTo.postMessage({ ...params, type: name });
    }

    return await getResponse();
}

async function getResponse() {
    // This function was modified by AI.
    // ai-fix: resolve from the message-port response and reject when disconnected
    const responsePort = portTo;
    if (responsePort == null) {
        throw new Error("Message channel is not connected");
    }

    return await new Promise((resolve) => {
        let eventListener = (event) => {
            if (event.data?.type == "moakdoge:return") {
                responsePort.removeEventListener("message", eventListener);
                resolve(event.data.value);
            }
        }
        responsePort.addEventListener("message", eventListener);
        setTimeout(() => {
            throw new Error("timeout!");
            resolve(null);
        }, 5000)
    });
}

export async function toggleRainbow() {
    await post("moakdoge:change-rainbow", { value: "toggle" });
}

export async function setRainbow(val) {
    await post("moakdoge:change-rainbow", { value: val });
}

export async function launchApp(app, params) {
    await post("moakdoge:launch-app", { value: app, params: params });
}

export async function getRainbow() {
    // This function was modified by AI.
    // ai-fix: install the response listener before sending the request
    return await post("moakdoge:is-rainbow");;
}



function onRecieve(event) {
    if (event.data?.type === "moakdoge:text-color") {
        document.documentElement.style.setProperty("--text-color", event.data.color);
    }
}

window.addEventListener("message", (event) => {
    // This function was modified by AI.
    // ai-fix: use the single transferred endpoint for two-way communication
    if (event.data?.type == "moakdoge:connect-message-channel") {
        /** @type {MessagePort} */
        let port = event.data.port;
        port.onmessage=onRecieve;
        portTo = port;
    }
});

