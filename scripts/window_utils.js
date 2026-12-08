import { getMobile } from "./constants.js";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export let windowElements = [];
const mainBody = document.getElementById("main-body");
export async function createWindow(w = "fit-content", h = "fit-content", title, closeCallback) {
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




export function registerWindow(windowElement, titleBar, closeButton, closeCallback) {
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

    function closeWindow() {
        let doClose = true;
        if (closeCallback != undefined && closeCallback != null) {
            try {
                doClose = closeCallback();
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
                lastFocusedWindow._focus();
            }
        }

    }
    windowElement._focus = focusWindow;
    windowElement._close = closeWindow;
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

    const stopDragging = (e) => {
        dragOffset = null;
        titleBar.releasePointerCapture?.(e.pointerId);
        titleBar.style.cursor = "grab";
    };

    titleBar.addEventListener("pointerup", stopDragging);
    titleBar.addEventListener("pointercancel", stopDragging);

}
export async function alertUser(title, message, blocking = false) {
    let onFinish;
    const closedPromise = new Promise((resolve) => {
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
export async function launchApp(appName, args = {}) {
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
    const supportsMobile = page.querySelector('meta[name="supports-mobile"]')?.content === "true";

    if (getMobile()) {
        if (!supportsMobile) {
            throw new Error(`Hey, ${appName} doesn't support mobile yet, sorry! Try on computer instead.`);
        }
        sizeX = page.querySelector('meta[name="mobile-width"]')?.content || page.querySelector('meta[name="win-width"]')?.content || sizeX;
        sizeY = page.querySelector('meta[name="mobile-height"]')?.content || page.querySelector('meta[name="win-height"]')?.content || sizeY;
    } else {
        sizeX = page.querySelector('meta[name="win-width"]')?.content || sizeX;
        sizeY = page.querySelector('meta[name="win-height"]')?.content || sizeY;
    }

    const fr = document.createElement("iframe");
    fr.style.width = sizeX;
    fr.style.height = sizeY;
    const win = await createWindow(sizeX, sizeY, title);
    win.appendChild(fr);
    await new Promise((resolve) => {
        fr.addEventListener("load", resolve, { once: true });
        fr.src = appUrl;
    });
    return win;
}