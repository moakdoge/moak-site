// @ts-check


/** 
 * @typedef {Object} Size2D
 * @property {number | string} width
 * @property {number | string} height
 */
/**
 * @typedef {Object} AppMeta
 * @property {Size2D} desktopSize
 * @property {Size2D} mobileSize
 * @property {Boolean} supportsMobile
 * @property {Boolean} resizable
 * @property {string} title
 * @property {string} name
*/

/**
 * @typedef {Object} MessageContext
 * @property {import("./activeapp.js").ActiveApp} app
 * @property {any} args
 */


/**
 * @typedef {(ctx: MessageContext) => Promise<any>} MessageCallback
 */
/** 
 * @typedef {Object} MessageCallbackObject
 * @property {string} message
 * @property {MessageCallback} callback
 */

/** 
 * @type {Record<string, MessageCallbackObject>}
 */
let callbackMessages = {};

/**
 * @param {string} message
 * @param {MessageCallback} callback
 */
export function createCallback(message, callback) {
    callbackMessages[message] = {
        message: message,
        callback: callback
    };

    return callback;
}

/**
 * 
 * @param {string} message 
 * @returns {MessageCallbackObject?}
 */
export function getCallback(message) {
    return callbackMessages[message];
}



/**
 * @param {number} width 
 * @param {number} height 
 * @returns {Size2D}
 */
function makeSize2D(width, height) {
    return {
        width:width,
        height:height
    }
}

/**
 * Makes an app meta.
 * @returns {AppMeta}
 */
function _createAppMeta() {
    return {
        desktopSize: {
            width: 0,
            height: 0
        },
        mobileSize: {
            width: 0,
            height: 0
        },
        supportsMobile: true,
        resizable: true,
        title: "",
        name: "",
        
    };
}

/**
 * Creates an AppMeta off an app name.
 * @param {string} name 
 * @returns {Promise<AppMeta>}
 */

export async function getAppMeta(name) {

    /** @type {AppMeta} */
    let meta = _createAppMeta();
    const appUrl = `/apps/${name}.html`
    const response = await fetch(appUrl);
    if (!response.ok) {
        throw new Error(`Unable to load ${name}: ${response.status} ${response.statusText}`);
    }
    const markup = await response.text();
    const page = new DOMParser().parseFromString(markup, "text/html");

    //title
    meta.title = page.title;
    meta.name = name;


    /**
     * 
     * @param {string} name 
     * @param {any} default_ */ 
    function getField(name, default_=undefined) {
        let value = /** @type {HTMLMetaElement | null} */ (page.querySelector(`meta[name="${name}"]`));
        if (value == undefined) {
            return default_;
        }
        if (value.content == "true") {
            return true;
        }
        if (value.content == "false"){
            return false;
        }
        return value.content;
    }

    //calculating mobile

    meta.mobileSize.width = getField("mobile-width", getField("win-width", "fit-content"));
    meta.mobileSize.height = getField("mobile-height", getField("win-height", "fit-content"));
    meta.supportsMobile = (getField("supports-mobile", false) == "true");

    //calculating PC
    meta.desktopSize.width = getField("win-width", "fit-content");
    meta.desktopSize.height = getField("win-height", "fit-content");


    //resize
    meta.resizable = getField("can-resize", true);
    console.log(meta.resizable, meta.name);
    return meta;
}


/**
 * Converts a number, like 100, to a percent, like "100%"
 * @param {number | string} value 
 */
export function fixValue(value) {
    // This function was modified by AI.
    // ai-fix: convert numeric dimensions once and preserve valid CSS strings
    if (value == "fit-content") {
        return "fit-content";
    }
    if (typeof value === "number" || /^\d+(?:\.\d+)?$/.test(value)) {
        return `${value}%`;
    }
    return value;
}

/**
 * Injects a script into an iframe.
 * @param {HTMLIFrameElement} iframe 
 * @param {string} url 
 */
function injectScript(iframe, url) {
    const childDocument = iframe.contentDocument;
    if (!childDocument) {
        throw new Error("childDocument is null!"); 
    }
    const receiver = childDocument.createElement("script");
    receiver.src = url;
    receiver.type = "module";
    childDocument.documentElement.appendChild(receiver);
}

/**
 * Creates a new iFrame.
 * @param {string} url 
 * @param {string} uuid
 * @param {import("../windows/window.js").Window} parent
 * @returns {Promise<HTMLIFrameElement>} 
 */
export async function createiFrame(url, uuid, parent) {
    // This function was modified by AI.
    // ai-fix: attach the iframe before waiting and let it fill the window

    const fr = document.createElement("iframe");
    fr.style.width = "100%";
    fr.style.height = "100%";
    fr.classList.add(`app-${uuid}`);

    const loaded = new Promise((resolve) => {
        fr.addEventListener("load", resolve, {once: true});
    });
    fr.src = url;
    parent.windowParts.window.appendChild(fr);
    await loaded;


    //inject the script
    injectScript(fr, "/scripts/apps/communicate.js");

    return fr;
}