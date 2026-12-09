//@ts-check
import { getMobile } from "./constants.js";
import { rainbowEnabled, toggleRainbow } from "./easteregg.js";
/**
 * Waits for the requested number of milliseconds.
 * @param {number} ms - Delay length in milliseconds.
 * @returns {Promise<void>} Resolves after the delay.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** @type {HTMLDivElement[]} */
export let windowElements = [];
const mainBody = /** @type {HTMLElement} */ (document.getElementById("main-body") ?? document.body);

const textColorMessageType = "moakdoge:text-color";

/**
 * Sends the current text color to same-origin app iframes.
 * @param {string} [color] - Optional text color override.
 * @returns {void}
 */
export function broadcastTextColor(color) {
    // This function was modified by AI.
    // ai-fix: send color updates through the parent-owned message port
    const textColor = color ?? getComputedStyle(document.documentElement).getPropertyValue("--text-color").trim();
    for (const iframe of document.querySelectorAll("iframe")) {
        /** @type {HTMLIFrameElement & { port?: MessagePort }} */ (iframe).port?.postMessage({ type: textColorMessageType, color: textColor });
    }
}

if (window.parent === window) {
    window.addEventListener("message", (event) => {
        if (event.data?.type === "moakdoge:request-text-color") {
            broadcastTextColor();
        }
    });

    const textColorObserver = new MutationObserver(() => broadcastTextColor());
    textColorObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
}
/**
 * Creates and mounts a draggable window element.
 * @param {string | number} [w="fit-content"] - Window width or "fit-content".
 * @param {string | number} [h="fit-content"] - Window height or "fit-content".
 * @param {string} title - The window title.
 * @param {(() => boolean | void) | null} [closeCallback=null] - Optional close-veto callback.
 * @returns {Promise<HTMLDivElement>} The created window element.
 */
export async function createWindow(w = "fit-content", h = "fit-content", title = "", closeCallback) {
    // This function was modified by AI.
    // ai-fix: mount into document.body when the app iframe has no main-body element
    const newElement = document.createElement("div");
    newElement.className = "window";
    newElement.style.width = `${String(w)}%`;
    if (w == "fit-content") {
        newElement.style.width = w;
    }
    newElement.style.height = `${String(h)}%`;
    if (h == "fit-content") {
        newElement.style.height = h;
    }

    mainBody.appendChild(newElement)

    const titleBar = document.createElement("div")
    titleBar.className = "title-bar"
    newElement.appendChild(titleBar);

    const titleItem = document.createElement("p");
    titleBar.appendChild(titleItem);
    titleItem.innerText = title;

    const closeButton = document.createElement("button");
    closeButton.className = "close-button";
    closeButton.innerText = "X";
    titleBar.appendChild(closeButton);


    registerWindow(newElement, titleBar, closeButton, closeCallback);
    return newElement;
}




/**
 * Registers dragging, focus, and close behavior on a window.
 * @param {HTMLDivElement} windowElement - The window element.
 * @param {HTMLDivElement} titleBar - The draggable title bar.
 * @param {HTMLButtonElement} closeButton - The close button.
 * @param {(() => boolean | void) | null} [closeCallback=null] - Optional close-veto callback.
 * @returns {void}
 */
export function registerWindow(windowElement, titleBar, closeButton, closeCallback) {
    // This function was modified by AI.
    /** @type {{x: number, y: number} | null} */
    let dragOffset = null;

    windowElements.push(windowElement);
    titleBar.addEventListener("pointerdown", (e) => {
        const bounds = windowElement.getBoundingClientRect();
        dragOffset = {
            x: e.clientX - bounds.left,
            y: e.clientY - bounds.top
        };
        titleBar.setPointerCapture(e.pointerId);
        titleBar.style.cursor = "grabbing";
    });

    /**
     * Brings the window to the front and unfocuses other windows.
     * @returns {void}
     */
    function focusWindow() {
        const windowIndex = windowElements.indexOf(windowElement);
        if (windowIndex !== -1) {
            windowElements.splice(windowIndex, 1);
            windowElements.push(windowElement);
        }

        windowElement.classList.add("focused");
        windowElement.classList.remove("unfocused")
        for (const otherWindow of windowElements) {
            if (otherWindow === windowElement) {
                continue;
            }
            otherWindow.classList.remove("focused");
            otherWindow.classList.add("unfocused");
        }
    }

    /**
     * Requests and performs the window close operation.
     * @returns {void}
     */
    function closeWindow() {
        // This function was modified by AI.
        let doClose = true;
        if (closeCallback != undefined && closeCallback != null) {
            try {
                doClose = closeCallback() !== false;
            } catch (c) {
                console.error(c);
                doClose = false;
            }
            if (!doClose) {
                return;
            }
        }

        if (doClose) {
            const windowIndex = windowElements.indexOf(windowElement);
            if (windowIndex !== -1) {
                windowElements.splice(windowIndex, 1);
            }

            windowElement.remove();
            const lastFocusedWindow = windowElements[windowElements.length - 1];
            if (lastFocusedWindow) {
                /** @type {HTMLDivElement & {_focus: () => void}} */ (lastFocusedWindow)._focus();
            }
        }

    }
    /** @type {HTMLDivElement & {_focus: () => void, _close: () => void}} */ (windowElement)._focus = focusWindow;
    /** @type {HTMLDivElement & {_focus: () => void, _close: () => void}} */ (windowElement)._close = closeWindow;
    windowElement.addEventListener("pointerdown", (e) => {
        focusWindow()
    })


    focusWindow();

    closeButton.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
    });

    closeButton.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeWindow();
    });

    titleBar.addEventListener("pointermove", (e) => {
        if (dragOffset === null) {
            return;
        }

        windowElement.style.position = "fixed";
        windowElement.style.transform = "none";
        windowElement.style.left = `${e.clientX - dragOffset.x}px`;
        windowElement.style.top = `${e.clientY - dragOffset.y}px`;
    });

    /**
     * Stops a title-bar drag operation.
     * @param {PointerEvent} e - The pointer release or cancellation event.
     * @returns {void}
     */
    const stopDragging = (e) => {
        dragOffset = null;
        titleBar.releasePointerCapture?.(e.pointerId);
        titleBar.style.cursor = "grab";
    };

    titleBar.addEventListener("pointerup", stopDragging);
    titleBar.addEventListener("pointercancel", stopDragging);

}
/**
 * Creates an alert window and optionally waits until it closes.
 * @param {string} title - The alert title.
 * @param {string} message - HTML message content.
 * @param {boolean} [blocking=false] - Whether to await window closure.
 * @returns {Promise<boolean>} True immediately for nonblocking alerts or after closure.
 */
export async function alertUser(title, message, blocking = false) {
    let onFinish;
    const closedPromise = new Promise((resolve) => {
        /**
         * Resolves the alert closure promise.
         * @returns {boolean} True to allow the window to close.
         */
        onFinish = () => {
            resolve(true);
            return true;
        };
    });

    let w = 40;
    let h = 20;
    if (getMobile()) {
        w = 70;
        h = 20;
    }
    let win = await createWindow(w, h, title, onFinish);

    let msg = document.createElement("p");
    win.appendChild(msg);
    msg.classList.add("text");
    msg.innerHTML = message;

    if (!blocking) {
        return true;
    }

    return closedPromise;
}


/**
 * Opens an image in a fitted window.
 * @param {string} title - The window title.
 * @param {string} image - The image URL.
 * @returns {Promise<void>}
 */
export async function showImage(title, image) {
    let win = await createWindow("fit-content", "fit-content", title);
    let imag = document.createElement("img");
    imag.src = image;
    imag.style.maxWidth = "80%";
    imag.style.width = "fit-content";
    imag.style.height = "fit-content";
    imag.style.alignSelf = "center";
    imag.style.justifySelf = "flex-start";

    win.appendChild(imag);

}

/**
 * 
 * @param {string} appName 
 */
/**
 * Loads an app page and mounts it in an iframe window.
 * @param {string} appName - The app directory name.
 * @param {Record<string, string>} [args={}] - Query string parameters.
 * @returns {Promise<HTMLDivElement>} The created app window.
 */
export async function launchApp(appName, args = {}) {
    // This function was modified by AI.
    const query = new URLSearchParams(args).toString();
    const appUrl = `/apps/${appName}.html${query ? `?${query}` : ""}`;
    const response = await fetch(appUrl);
    if (!response.ok) {
        throw new Error(`Unable to load ${appName}: ${response.status} ${response.statusText}`);
    }

    const markup = await response.text();
    const page = new DOMParser().parseFromString(markup, "text/html");
    const title = page.title;
    let sizeX = "fit-content";
    let sizeY = "fit-content";
    const supportsMobile = /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="supports-mobile"]'))?.content === "true";

    if (getMobile()) {
        if (!supportsMobile) {
            throw new Error(`Hey, ${appName} doesn't support mobile yet, sorry! Try on computer instead.`);
        }
        sizeX = /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="mobile-width"]'))?.content || /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="win-width"]'))?.content || sizeX;
        sizeY = /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="mobile-height"]'))?.content || /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="win-height"]'))?.content || sizeY;
    } else {
        sizeX = /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="win-width"]'))?.content || sizeX;
        sizeY = /** @type {HTMLMetaElement | null} */ (page.querySelector('meta[name="win-height"]'))?.content || sizeY;
    }

    const fr = document.createElement("iframe");
    fr.style.width = sizeX;
    fr.style.height = sizeY;
    let old = fr.style.display;
    fr.style.display = "none";

    let msgChannel = new MessageChannel();

    /** @type {HTMLIFrameElement & { port?: MessagePort }} */ (fr).port = msgChannel.port1;

    const win = await createWindow(sizeX, sizeY, title);
    win.appendChild(fr);
    await new Promise((resolve) => {
        fr.addEventListener("load", resolve, { once: true });
        fr.src = appUrl;
    });

    try {
        const childDocument = fr.contentDocument;
        if (childDocument) {
            const receiver = childDocument.createElement("script");
            receiver.src = "/scripts/apps/communicate.js";
            receiver.type = "module";
            childDocument.documentElement.appendChild(receiver);
            broadcastTextColor();
        }
    } catch (error) {
        // Cross-origin iframes cannot receive or expose CSS variables.
    }

    let id = `window-${crypto.randomUUID()}`;
    fr.classList.add(id)
    // @ts-ignore
    fr._window = win;
    msgChannel.port1.onmessage = ((ev) => {
        // This function was modified by AI.
        // ai-fix: forward the channel payload as a same-window message
        let dta = ev.data
        dta._sender = id;
        window.postMessage(dta, window.location.origin);
    });
    
    fr.contentWindow?.postMessage({
        type: "moakdoge:connect-message-channel",
        port: msgChannel.port2
    }, "*", [msgChannel.port2]);
    fr.style.display = old;
    return win;
}


function ret(iframe, value=undefined) {
    if (iframe == undefined) {
        console.warn("iframe is null, ignoring return!");
        return;
    }
    if (iframe.port == undefined) {
        console.warn("iframe port 2 is null, ignoring return!");
        return;
    }
    iframe.port?.postMessage({
        type: "moakdoge:return",
        value: value
    });
}
window.addEventListener("message", async (event) => {
    // This function was modified by AI.
    // ai-fix: answer rainbow-state requests through connected app ports
    let iframe = document.getElementsByClassName(event.data._sender)[0];
    if (event.data?.type === "moakdoge:is-rainbow") {
        await ret(iframe, rainbowEnabled);
    }

    if (event.data?.type == "moakdoge:close") {
        await ret(iframe);
        iframe._win._close();

    }

    if (event.data.type === "moakdoge:change-rainbow") {
        let value = event.data.value;
        if (value == true) {
            toggleRainbow();
        }else if (value == false) {
            toggleRainbow();
        } else {
            toggleRainbow();
        }
    }

    if (event.data.type == "moakdoge:launch-app") {
        let value = event.data.value;
        await launchApp(value, event.data.params);
    }
    await ret(iframe);

});