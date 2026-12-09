//@ts-check

/** @type {HTMLDivElement} */
// @ts-ignore
const topbar = document.getElementById("topbar");

export class BarButton {
    /**
     * Creates a top-bar application button and registers its DOM events.
     * @param {string} name - The button label.
     * @param {() => Promise<HTMLDivElement | null>} clickedCallback - Opens the button's window.
     * @param {(() => void) | null} [rightClickedCallback=null] - Handles right-click actions.
     */
    constructor(name, clickedCallback, rightClickedCallback = null) {
        /** @type {string} */
        this.name = name;
        /** @type {function} */
        this.callback = clickedCallback;
        /** @type {function | null} */
        this.rightClickedCallback = rightClickedCallback;

        let tmp = this.#createDiv();
        /** @type {HTMLDivElement} */
        this.button = tmp.div;
        /** @type {HTMLElement} */
        this.label = tmp.label;
        this.#registerEvents();

        /** @type {HTMLDivElement?} */
        this.openWindow = null;

    }

    /**
     * Opens the associated window or focuses it when already open.
     * @returns {void}
     */
    click() {
        if (!document.contains(this.openWindow)) {
            this.openWindow = null;
        }
        if (!this.openWindow) {
            // @ts-ignore
            this.callback().then(
                /**
                 * Stores the opened window when the callback succeeds.
                 * @param {HTMLDivElement | null} o - The opened window or null.
                 * @returns {void}
                 */
                (o) => {
                    if (o) {
                        this.openWindow = o;
                    }
                }
            )
        }else{
            // @ts-ignore
            this.openWindow._focus();
        }
    }

    /**
     * Invokes the optional right-click callback.
     * @returns {void}
     */
    rightClick() {
        if (this.rightClickedCallback != null) {
            this.rightClickedCallback();
        }
    }
    /**
     * Registers click and context-menu event handlers for the button.
     * @returns {void}
     */
    #registerEvents() {
        //left click
        this.button.addEventListener("click", (
            /** @type {MouseEvent} */ e
        ) => {
            e.preventDefault();
            this.click();
        });
        //right click
        this.button.addEventListener('contextmenu', (
            /** @type {MouseEvent} */ e
        ) => {
            e.preventDefault();
            this.rightClick();
        });
    }
    /**
     * Creates and mounts the button DOM elements.
     * @returns {{div: HTMLDivElement, label: HTMLElement}} The button and label elements.
     */
    #createDiv() {
        let dv = document.createElement("div");
        dv.classList.add("app-text");
        topbar.appendChild(dv);

        let lbl = document.createElement("span");
        dv.appendChild(lbl);
        lbl.innerText = this.name;


        return { div: dv, label: lbl };
    }

    /**
     * Removes the button element from the document.
     * @returns {void}
     */
    destroy() {
        this.button.remove();
    }
}