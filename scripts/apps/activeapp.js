// @ts-check

import * as apputils from "./apputils.js";
import * as winutils from "../window_utils.js";
import { getMobile } from "../constants.js";


/**
 * @type {ActiveApp[]}
 */
export let existingApps = [];
export class ActiveApp {

    /**
     * 
     * @param {string} name
    * @param {Record<string, any>} params
     */
    constructor(name, params = {}) {
        /** @type {string} */
        this.name = name;
        /** @type {Record<string, any>} */
        this.params = params;
        /** @type {string} */
        this.url = this.#getUrl();
        /** @type {HTMLIFrameElement} */
        this.iframe;
        /** @type {HTMLDivElement} */
        this.window;
        /** @type {apputils.AppMeta} */
        this.meta;
        /** @type {MessageChannel} */
        this.channel = new MessageChannel();
        /** @type {string} */
        this.uuid = crypto.randomUUID();

        existingApps.push(this);
    }

    /**
     * @returns {string}
     */
    #getUrl() {
        const query = new URLSearchParams(this.params).toString();
        const appUrl = `/apps/${this.name}.html${query ? `?${query}` : ""}`;
        return appUrl;
    }


    async init() {
        // This function was modified by AI.
        // ai-fix: create the window before waiting for its iframe to load
        this.meta = await apputils.getAppMeta(this.name);
        const size = getMobile() ? this.meta.mobileSize : this.meta.desktopSize;
        this.window = await winutils.createWindow(
            apputils.fixValue(size.width),
            apputils.fixValue(size.height),
            this.meta.title
        );
        this.iframe = await apputils.createiFrame(this.url, this.meta, this.uuid, this.window);
        this.#registerEvents();
    }

    #registerEvents() {
        // This function was modified by AI.
        // ai-fix: preserve the ActiveApp receiver for incoming messages
        this.iframe.contentWindow?.postMessage({
            type: "moakdoge:connect-message-channel",
            port: this.channel.port2
        }, "*", [this.channel.port2]);

        this.channel.port1.onmessage = (event) => this.#onMessage(event);
    }

    /**
     * Sends a message to the iframe.
     * @param {string} message
     * @param {Record<any, any>} value
    */

    send(message, value) {
        value["type"] = message;
        this.channel.port1.postMessage(value);
    }


    /**
     * Returns to an iframe call.
     * @param {any} value 
     * @param {string} id 
     */
    #return(value, id) {
        this.send("moakdoge:return", {
            value: value,
            id: id
        });
    }
    /**
     * 
     * @param {MessageEvent} event 
     */
    async #onMessage(event) {
        const id = event.data.id;
        const type = event.data.type;
        const callback = apputils.getCallback(type);
        if (callback) {
            let content = await callback.callback({
                app: this,
                args: event.data
            });
            this.#return(content, id);
            return;
        }
        console.warn(`Could not find a callback for message: ${type}`);
        this.#return(undefined, id);
    }

    async close() {
        const idx = existingApps.indexOf(this);
        if (idx !== -1) {existingApps.splice(idx, 1);}

        // @ts-ignore
        this.window._close();
    }

}