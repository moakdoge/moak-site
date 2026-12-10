// @ts-check

import * as apputils from "./apputils.js";
import * as winutils from "../window_utils.js";
import { getMobile } from "../constants.js";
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
        /** @type {Record<string, (event: MessageEvent) => any>} */
        this.recieveCallbacks = {};
    }

    /**
     * @returns {string}
     */
    #getUrl() {
        const query = new URLSearchParams(this.params).toString();
        const appUrl = `/apps/${this.name}.html${query ? `?${query}` : ""}`;
        return appUrl;
    }

    /**
     * @param {string} event
     * @param {(event: MessageEvent) => any} callback
     */
    #registerCallback(event, callback) {
        this.recieveCallbacks[event] = callback;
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
        this.iframe.contentWindow?.postMessage({
            type: "moakdoge:connect-message-channel",
            port: this.channel.port2
        }, "*", [this.channel.port2]);

        this.channel.port1.onmessage = this.#onMessage;
    }

    async #return(value) {
        this.channel.port2.postMessage({
            type: "moakdoge:return",
            value: value
        });
    }
    /**
     * 
     * @param {MessageEvent} event 
     */
    async #onMessage(event) {
        console.log("recieved!", event);

        if (this.recieveCallbacks[event.type]) {
            await this.#return(this.recieveCallbacks[event.type](event));
        }
    }


}