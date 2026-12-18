//@ts-check
import {registerStringVariable} from './strings.js';
import {getHostname, getUsername, getStartupTime, birthday, getUserCount} from "./constants.js";


/* This is for purely variables. it loads AFTER backend.js and is exclusively used to keep the main one clean. */


/**
 * Returns the registered username string variable.
 * @returns {Promise<string>} The current username.
 */
registerStringVariable("username", async function() {
    return getUsername();
});

/**
 * Returns the registered hostname string variable.
 * @returns {Promise<string>} The current hostname.
 */
registerStringVariable("hostname", async function() {
    return getHostname();
});

/**
 * Returns the browser user-agent string variable.
 * @returns {Promise<string>} The browser user agent.
 */
registerStringVariable("useragent", async function() {
    return navigator.userAgent;
});

/**
 * Returns the screen width string variable.
 * @returns {Promise<string>} The screen width.
 */
registerStringVariable("width", async function() {
    return String(window.screen.width);
});

/**
 * Returns the screen height string variable.
 * @returns {Promise<string>} The screen height.
 */
registerStringVariable("height", async function() {
    return String(window.screen.height);
});


/**
 * Returns the calculated age string variable.
 * @returns {Promise<number>} The age in years.
 */
registerStringVariable("age", async function() {
    return Math.floor((Date.now() - birthday.getTime()) / 3.15576e10);
});


/* time */
/**
 * Returns the current millisecond component.
 * @returns {Promise<number>} The millisecond component.
 */
registerStringVariable("milisecond", async function() {
    return Math.floor(Date.now()) % 1000;
});
/**
 * Returns the current seconds component.
 * @returns {Promise<string>} The padded seconds component.
 */
registerStringVariable("second", async function() {
    return String(Math.floor(Date.now() / 1000) % 60).padStart(2, "0");
});
/**
 * Returns the current minutes component.
 * @returns {Promise<string>} The padded minutes component.
 */
registerStringVariable("minute", async function() {
    return String(Math.floor(Date.now() / 60000) % 60).padStart(2, "0");
});
/**
 * Returns the current hours component.
 * @returns {Promise<string>} The padded hours component.
 */
registerStringVariable("hour", async function() {
    return String(new Date().getHours()).padStart(2, "0");
});
/**
 * Returns the current day of the month.
 * @returns {Promise<number>} The day of the month.
 */
registerStringVariable("day", async function() {
    return new Date().getDate();
});
/**
 * Returns the one-based current month number.
 * @returns {Promise<number>} The month number.
 */
registerStringVariable("month", async function() {
    return new Date().getMonth() + 1;
});
/**
 * Returns the localized full month name.
 * @returns {Promise<string>} The month name.
 */
registerStringVariable("longmonth", async function() {
    return new Date().toLocaleString('en-US', { month: 'long' });
});
/**
 * Returns the current four-digit year.
 * @returns {Promise<number>} The current year.
 */
registerStringVariable("year", async function() {
    return new Date().getFullYear();
});
/**
 * Returns the localized full year string.
 * @returns {Promise<string>} The formatted year.
 */
registerStringVariable("longyear", async function() {
    return new Date().toLocaleString('en-US', { year: 'numeric' });
});
/**
 * Returns the localized weekday name.
 * @returns {Promise<string>} The weekday name.
 */
registerStringVariable("weekday", async function() {
    return new Date().toLocaleString('en-US', { weekday: 'long' });
});

/* uptime stats */
/**
 * Returns the elapsed application uptime in milliseconds.
 * @returns {Promise<number>} Uptime in milliseconds.
 */
async function getUptimeMilliseconds() {
    return Math.max(Date.now() - (await getStartupTime()).getTime(), 0);
}

/**
 * Returns the uptime millisecond component.
 * @returns {Promise<number>} The uptime milliseconds modulo 1000.
 */
registerStringVariable("uptime-milisecond", async function() {
    return (await getUptimeMilliseconds()) % 1000;
});
/**
 * Returns the uptime second component.
 * @returns {Promise<number>} The uptime seconds modulo 60.
 */
registerStringVariable("uptime-second", async function() {
    return Math.floor(await getUptimeMilliseconds() / 1000) % 60;
});
/**
 * Returns the uptime minute component.
 * @returns {Promise<number>} The uptime minutes modulo 60.
 */
registerStringVariable("uptime-minute", async function() {
    return Math.floor(await getUptimeMilliseconds() / 60000) % 60;
});
/**
 * Returns the uptime hour component.
 * @returns {Promise<number>} The uptime hours modulo 24.
 */
registerStringVariable("uptime-hour", async function() {
    return Math.floor(await getUptimeMilliseconds() / 3600000) % 24;
});
/**
 * Returns the uptime day component.
 * @returns {Promise<number>} The elapsed uptime in days.
 */
registerStringVariable("uptime-day", async function() {
    return Math.floor(await getUptimeMilliseconds() / 86400000);
});

/**
 * Returns the pronunciation string variable.
 * @returns {Promise<string>} The pronunciation value.
 */
registerStringVariable("pronounce", async function() {
    return "/moʊk/";
});
/**
 * Returns the nickname string variable.
 * @returns {Promise<string>} The nickname value.
 */
registerStringVariable("nick", async function() {
    return "Moak";
});

registerStringVariable("viewer-count", async function () {
    return await getUserCount(false);
})

