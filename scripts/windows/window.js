import * as apputils from "../apps/apputils.js";
import * as alertobj from "../windows/alert.js";


/** 
 * @typedef {Object} WindowParts
 * @property {HTMLDivElement} window
 * @property {HTMLParagraphElement} titleText
 * @property {HTMLDivElement} titleBar
 * @property {HTMLButtonElement} closeButton
 */

/** @type {Window[]} */
export let openWindows = [];
export class Window{
    /**
     * Creates and mounts a draggable window element.
     * @param {string | number} [w="fit-content"] - Window width or "fit-content".
     * @param {string | number} [h="fit-content"] - Window height or "fit-content".
     * @param {string} title - The window title.
     * @param {(() => boolean | void) | null} [closeCallback=null] - Optional close-veto callback.
     * @returns {Promise<HTMLDivElement>} The created window element.
     */
    constructor (w = "fit-content", h = "fit-content", title = "", closeCallback=null) {
        // This function was modified by AI.
        // ai-fix: normalize raw window dimensions once
        /** @type {apputils.Size2D} */
        this.size = {width: apputils.fixValue(w), height: apputils.fixValue(h)};

        /** @type {string} */
        this.title = title;

        /** @type {(() => boolean | void) | null} */
        this.closeCallback = closeCallback;
        
        /** @type {WindowParts} */
        this.windowParts = {};

        /** @type {apputils.Size2D} */
        this.windowSizeOffset = {width: 0, height: 0};
        this.#createCore();
        this.#registerEvents();
        
    }

    /**
     * Creates a simple alert shown to the user.
     * @param {string} message 
     */

    static async Alert(message) {
        let alert = new alertobj.BaseAlert(message);
        await alert.show();
    }
    /**
     * @param {HTMLDivElement} win
     * @returns {HTMLDivElement}
     */

    #createTitleBar(win) {
        const titleBar = document.createElement("div")
        titleBar.className = "title-bar"
        win.appendChild(titleBar);

        const titleItem = document.createElement("p");
        titleBar.appendChild(titleItem);
        titleItem.innerText = this.title;

        const closeButton = document.createElement("button");
        closeButton.className = "close-button";
        closeButton.innerText = "X";
        titleBar.appendChild(closeButton);

        this.windowParts.titleBar = titleBar;
        this.windowParts.titleText = titleItem;
        this.windowParts.closeButton = closeButton;

        openWindows.push(this);
    }


    #createCore() {
        // This function was modified by AI.
        // ai-fix: apply the configured width to the window
        let win = document.createElement("div");
        win.className = "window";
        win.style.width = this.size.width;
        win.style.height = this.size.height;

        document.body.appendChild(win);
        this.#createTitleBar(win);
        this.windowParts.window = win;
    }



    #addFocusState() {
        this.windowParts.window.classList.add("focused");
        this.windowParts.window.classList.remove("unfocused");
    }

    unfocus() {
        this.windowParts.window.classList.add("unfocused");
        this.windowParts.window.classList.remove("focused");
    }

    focus() {
        const windowIndex = openWindows.indexOf(this);
        if (windowIndex !== -1) {
            openWindows.splice(windowIndex, 1);
            openWindows.push(this);
        }

        this.#addFocusState();
        for (const otherWindow of openWindows) {
            if (otherWindow === this) {
                continue;
            }
            otherWindow.unfocus();
        }
    }


    #forceClose() {
        // This function was modified by AI.
        // ai-fix: remove this window before selecting the next focused window
        const windowIndex = openWindows.indexOf(this);
        if (windowIndex !== -1) {
            openWindows.splice(windowIndex, 1);
        }

        this.windowParts.window.remove();
        const lastFocusedWindow = openWindows[openWindows.length - 1];
        if (lastFocusedWindow) {
            lastFocusedWindow.focus();
        }
    }/** @type {HTMLDivElement & {_focus: () => void}} */ 

    close() {
        const closeCallback = this.closeCallback;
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
            this.#forceClose();
        }
    }

    #resize() {
        this.windowParts.window.style.width = `calc(${this.size.width} + ${this.windowSizeOffset.width}px)`;
        this.windowParts.window.style.height = `calc(${this.size.height} + ${this.windowSizeOffset.height}px)`;
    }

    #registerEvents() {
        /** @type {{x: number, y: number} | null} */
        let dragOffset = null;
        let canResize = false;
        let mouseDown = false;
        const titleBar = this.windowParts.titleBar;
        const windowElement = this.windowParts.window;
        const closeButton = this.windowParts.closeButton;

        titleBar.addEventListener("pointerdown", (e) => {
            const bounds = windowElement.getBoundingClientRect();
            dragOffset = {
                x: e.clientX - bounds.left,
                y: e.clientY - bounds.top
            };
            titleBar.setPointerCapture(e.pointerId);
            titleBar.style.cursor = "grabbing";
        });

        windowElement.addEventListener("pointerdown", (e) => {
            this.focus();
            mouseDown = true;
        })

        windowElement.addEventListener("pointerup", (e) => {
            mouseDown = false;
        })


        closeButton.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
        });

        closeButton.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.close();
        });


        windowElement.addEventListener("pointermove", (e) => {
            // This function was modified by AI.
            // ai-fix: detect the bottom-right corner relative to this window.
            const bounds = windowElement.getBoundingClientRect();
            const isBottomRightCorner =
                e.clientX >= bounds.right - 16 &&
                e.clientY >= bounds.bottom - 16;
            console.log(e);
            if (isBottomRightCorner) {
                document.body.style.cursor = "crosshair";
                canResize = true;
            } else {
                document.body.style.cursor = "auto";
                canResize = false;
            }

            console.log(canResize, mouseDown);
            if (canResize && mouseDown) {
                this.windowSizeOffset.width += e.movementX;
                this.windowSizeOffset.height += e.movementY;
                this.#resize();
            }
        });

        titleBar.addEventListener("pointermove", (e) => {
            if (dragOffset === null) {
                return;
            }

        

            const windowElement = this.windowParts.window;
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
        this.focus();
    }
}