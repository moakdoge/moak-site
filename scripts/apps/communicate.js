/**
 * 
 * @param {string} name 
 * @param {Record<string, unknown>} [params={}] 
 */


/** @type {MessagePort} */
let portTo = null;

/**
 * 
 * @param {string} name 
 * @param {any} params 
 * @returns {Promise<any>}
 */
export async function post(name, params = {}) {
    // This function was modified by AI.
    // ai-fix: support messages without a payload
    let randomID = crypto.randomUUID();
    if (portTo != null) {
        portTo.postMessage({ ...params, type: name, id: randomID});
    }

    return await getResponse(randomID);
}

async function getResponse(randomID) {
    // This function was modified by AI.
    // ai-fix: resolve from the message-port response and reject when disconnected
    const responsePort = portTo;
    if (responsePort == null) {
        throw new Error("Message channel is not connected");
    }

    
    return await new Promise((resolve) => {
        let timeout = setTimeout(() => {
            throw new Error("timeout!");
        }, 5000);

        let eventListener = (event) => {
            if (event.data?.type == "moakdoge:return" && event.data?.id == randomID) {
                responsePort.removeEventListener("message", eventListener);
                resolve(event.data.value);
                clearTimeout(timeout);
            }
        }
        responsePort.addEventListener("message", eventListener);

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

export async function getCurrentPath() {
    let res = await post("moakdoge:get-file-path", {});
    return res.path;
}

export async function getAppNames() {
    return await post("moakdoge:get-app-names", {});
}

/**
 * 
 * @returns {string}
 */
export async function getCurrentUsername() {
    return await post("moakdoge:get-user", {});
}
/**
 * 
 * @returns {string}
 */
export async function getCurrentHostname() {
    return await post("moakdoge:get-hostname", {});
}
/**
 * 
 * @param {string} username 
 * @returns 
 */
export async function setCurrentUsername(username) {
    return await post("moakdoge:set-user", {name: username});
}
/**
 * 
 * @param {string} hostname 
 * @returns 
 */
export async function setCurrentHostname(hostname) {
    return await post("moakdoge:set-hostname", {hostname: hostname});
}
export async function setCurrentPath(path) {
    let res = await post("moakdoge:set-file-path", {path: path});
    return;
}

export async function quitApp() {
    await post("moakdoge:close", {});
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

