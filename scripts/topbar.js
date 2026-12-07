//@ts-check

/** @type {HTMLDivElement} */
// @ts-ignore
const topbar = document.getElementById("topbar");

export class BarButton {
    /**
     * 
     * @param {string} name 
     * @param {function} clickedCallback
     * @param {function | null} rightClickedCallback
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

    click() {
        if (!document.contains(this.openWindow)) {
            this.openWindow = null;
        }
        if (!this.openWindow) {
            // @ts-ignore
            this.callback().then((o) => {
                if (o) {
                    this.openWindow = o;
                }
            })
        }else{
            // @ts-ignore
            this.openWindow._focus();
        }
    }

    rightClick() {
        if (this.rightClickedCallback != null) {
            this.rightClickedCallback();
        }
    }
    #registerEvents() {
        //left click
        this.button.addEventListener("click", (e) => {
            e.preventDefault();
            this.click();
        });
        //right click
        this.button.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.rightClick();
        });
    }
    #createDiv() {
        let dv = document.createElement("div");
        dv.classList.add("app-text");
        topbar.appendChild(dv);

        let lbl = document.createElement("span");
        dv.appendChild(lbl);
        lbl.innerText = this.name;


        return { div: dv, label: lbl };
    }

    destroy() {
        this.button.remove();
    }
}