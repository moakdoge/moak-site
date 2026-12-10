//@ts-check
/* purely used for the easter egg lol */

import { broadcastTextColor, launchApp } from "./window_utils.js";
import * as apputils from "./apps/apputils.js";
const konamiCode = [
    "arrowup", "arrowup", "arrowdown", "arrowdown",
    "arrowleft", "arrowright", "arrowleft", "arrowright",
    "b", "a", "start"
];
let konamiProgress = 0;
export let rainbowEnabled = false;
let rainbowProgress = 0;
/** @type {string | null} */
let oldValue = null;

/**
 * Toggles the rainbow text effect and restores or saves the configured text color.
 * @returns {void}
 */
export function toggleRainbow() {
    // This function was modified by AI.
    rainbowEnabled=!rainbowEnabled;
    if (rainbowEnabled) {
        oldValue = document.documentElement.style.getPropertyValue("--text-color");
    }else if (oldValue !== null) {
        document.documentElement.style.setProperty("--text-color", oldValue);
        broadcastTextColor(oldValue);
    }
}


/**
 * Handles keyboard input and advances the Konami code sequence.
 * @param {KeyboardEvent} event - The keydown event.
 * @returns {void}
 */
document.addEventListener("keydown", (event) => {
    const key = event.key === "Enter" ? "start" : event.key.toLowerCase();

    if (key === konamiCode[konamiProgress]) {
        konamiProgress++;
    } else {
        konamiProgress = key === konamiCode[0] ? 1 : 0;
    }

    if (konamiProgress === konamiCode.length) {
        toggleRainbow();
        konamiProgress = 0;
    }
});


/**
 * Advances the rainbow text color while the effect is enabled.
 * @param {number} params - The interval callback argument supplied by setInterval.
 * @returns {Promise<void>}
 */
async function rainbow(params) {
    // This function was modified by AI.
    if (!rainbowEnabled) {

        return;
    }
    rainbowProgress += 0.25;
    let hsvStr = `hsl(${Math.floor(rainbowProgress)}, 50%, 50%)`;
    if (rainbowProgress > 359) {
        rainbowProgress = 0;
    }
    document.documentElement.style.setProperty("--text-color", hsvStr);
    broadcastTextColor(hsvStr);

}

apputils.createCallback("moakdoge:is-rainbow", async (ctx) => {
    return rainbowEnabled;
});

apputils.createCallback("moakdoge:change-rainbow", async (ctx) => {
    let val = ctx.args.value;
    let value = val;
    if (value == true) {
        rainbowEnabled = false;
        toggleRainbow()
    }else if (value == false) {
        rainbowEnabled = true;
        toggleRainbow();
    } else {
        toggleRainbow();
    }

});

setInterval(rainbow, 0.1);