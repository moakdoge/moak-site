import *  as winobj from "./window.js";
import * as appobj from "../apps/activeapp.js";
export class BaseAlert {
    /**
     * A base alert.
     * @param {string} title 
     * @param {string} text 
     */
    constructor(title, text) {
        this.title = title;
        this.text = text;
    }

    /**
     * Shows the alert.
     */
    async show() {
        let alert = new appobj.ActiveApp("alert", {"content": this.text});
        await alert.init();
    }
}