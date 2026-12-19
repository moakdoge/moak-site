//@ts-check
import { fileManager } from "../filesystem/file_system.js";
let username = "root";
let hostname = "moakdoge.dev";


const startupTime = new Date();
/**
 * Returns the time when the application module started.
 * @returns {Promise<Date>} The startup date.
 */
export async function getStartupTime() {
    return startupTime;
}



/**
 * Returns the count of viewers that have visited.
 * @param {boolean} count
 */
export async function getUserCount(count) {
  let method = count ? "POST" : "GET";
  console.log(method, count);
  try {
      let ans = await fetch("https://count.moakdoge.dev/count", {method: method})
    if (!ans.ok) {
      return NaN;
    }
    let js = await ans.json();
    // @ts-ignore
    return js.total;
  } catch (c) {
    return NaN;
  }
}
/**
 * Builds the terminal prompt using the current user, host, and directory.
 * @returns {Promise<string>} The formatted prompt string.
 */
export async function getPrompt() {
    let prompt = `${getUsername()}@${getHostname()}`
    let path = await fileManager.getDirectory();
    let final = `${prompt} (${path}) ❯ `
    return final;
}



let mobileUser = window.innerWidth < 720;
export const getUsername = () => {return username;};
/** @returns {string} The current hostname. */
export const getHostname = () => hostname;
/** @returns {boolean} Whether the viewport is using the mobile layout. */
export const getMobile = () => mobileUser;
/** @type {string[]} */
export let appNames = [];//["badapple", "calc", "notepad", "snake", "terminal", "jetpack", "wordle", "subway", "adcap"];
export const getAppNames = () => appNames;
/**
 * @param {string} name_
 */
export function registerAppName(name_) {
  appNames.push(name_); 
  console.log(name_, appNames);
}



/**
 * Updates the hostname and persists it in a cookie when changed.
 * @param {string} host - The new hostname.
 * @returns {void}
 */
export function setHostname(host) {
    if (hostname != host) {
      setCookie("hostname", host);
    }
    hostname = host;
}
/**
 * Updates the username and persists it in a cookie when changed.
 * @param {string} user - The new username.
 * @returns {void}
 */
export function setUsername(user) {
      if (username != user) {
      setCookie("username", user);
    }
    username = user;
}


export const birthday = new Date("2010-03-17T15:00:04.000Z");
/**
 * Sets a URL-encoded browser cookie with optional attributes.
 * @param {string} name - The cookie name.
 * @param {string} value - The cookie value.
 * @param {{days?: number, path?: string, domain?: string, secure?: boolean, sameSite?: 'Strict'|'Lax'|'None'}} [options={}] - Cookie attributes.
 * @returns {void}
 */
export function setCookie(name, value, options = {}) {
  const {
    days,
    path = '/',
    domain,
    secure = window.location.protocol === 'https:',
    sameSite = 'Lax',
  } = options;

  let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  if (typeof days === 'number') {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    cookieString += `; expires=${expires}`;
  }

  if (path) cookieString += `; path=${path}`;
  if (domain) cookieString += `; domain=${domain}`;
  if (sameSite) cookieString += `; SameSite=${sameSite}`;
  if (secure) cookieString += '; Secure';

  document.cookie = cookieString;
}

/**
 * Retrieves and URL-decodes a browser cookie by name.
 *
 * @param {string} name - The name of the cookie to retrieve.
 * @param {*} [defaultValue=null] - Fallback value if the cookie does not exist.
 * @returns {string|*} The decoded cookie value, or defaultValue if not found.
 */
/**
 * Retrieves and URL-decodes a browser cookie by name.
 * @param {string} name - The cookie name.
 * @param {*} [defaultValue=null] - The fallback value when absent.
 * @returns {string|*} The decoded cookie value or fallback.
 */
export function getCookie(name, defaultValue = null) {
  const encodedName = `${encodeURIComponent(name)}=`;
  const cookies = document.cookie ? document.cookie.split('; ') : [];

  for (const cookie of cookies) {
    if (cookie.startsWith(encodedName)) {
      const rawValue = cookie.slice(encodedName.length);
      return decodeURIComponent(rawValue);
    }
  }

  return defaultValue;
}


if (getCookie("counted-view", false) == false) {
  let val = await getUserCount(true);
  if (!Number.isNaN(val)) {  setCookie("counted-view", "true"); }
}
setUsername(getCookie("username", username));
setHostname(getCookie("hostname", hostname));

/**
 * Updates the mobile layout flag when the browser viewport is resized.
 * @param {UIEvent} event - The resize event.
 * @returns {void}
 */
addEventListener("resize", function (event) {
  mobileUser = window.innerWidth < 720;
})