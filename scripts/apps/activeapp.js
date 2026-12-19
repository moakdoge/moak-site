// @ts-check

import * as apputils from "./apputils.js";
import * as winobj from "../windows/window.js";
import { getMobile } from "../utils/constants.js";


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
        /** @type {winobj.Window} */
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
        // ai-fix: pass raw dimensions for one-time normalization by Window
        this.meta = await apputils.getAppMeta(this.name);
        console.log(this.meta);
        if (getMobile() && !this.meta.supportsMobile) {
            throw Error("No mobile support!");
        }
        const size = getMobile() ? this.meta.mobileSize : this.meta.desktopSize;
        this.window = await new winobj.Window(
            size.width,
            size.height,
            this.meta.title
        );
        this.window.resizable = this.meta.resizable;
        this.iframe = await apputils.createiFrame(this.url, this.uuid, this.window);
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
        this.window.close();
        this.channel.port1.close();
        this.channel.port2.close();
    }

}