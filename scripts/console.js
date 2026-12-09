//@ts-check
import * as strutils from "./strings.js"
import { getMobile, getPrompt } from "./constants.js";
export class ConsoleObject {
    /**
     * Creates a terminal console and wires its input events.
     * @param {HTMLDivElement} logElement The element that contains rendered log entries.
     * @param {HTMLTextAreaElement} inputPrompt The container element for command input.
     * @param {HTMLDivElement} windowElement The terminal window element.
     * @param {HTMLElement} inputPromptText The element that renders the active prompt.
     * @param {HTMLTextAreaElement} commandInput The textarea used to enter commands.
     * @param {(rawInput: string) => (void|Promise<void>)} onEnter Handles an entered command.
     */
    // This description was made by AI.
    constructor(logElement, inputPrompt, windowElement, inputPromptText, commandInput, onEnter) {
        /** @type {string[]} */
        this.logs = [];
        /** @type {HTMLDivElement} */
        this.logElement = logElement;
        /** @type {HTMLTextAreaElement} */
        this.inputElement = inputPrompt;
        /** @type {HTMLDivElement} */
        this.windowElement = windowElement;
        /** @type {HTMLElement} */
        this.promptTextElement = inputPromptText;
        /** @type {HTMLTextAreaElement} */
        this.commandInput = commandInput;
        /** @type {string[]} */
        this.commandHistory = [];
        /** @type {number} */
        this.cursor = 0;
        /** @type {boolean} */
        this.isRunning = false;
        /** @type {(rawInput: string) => (void|Promise<void>)} */
        this.onEnter = onEnter;

        this.commandInput.addEventListener("input", async () => {
            await this.#resizeCommandInput();
        });
        this.commandInput.addEventListener("keydown", async (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                const rawInput = this.commandInput.value;
                await this.prompt(rawInput);
            } else if (event.key === "ArrowUp") {
                event.preventDefault();
                this.cursor++;
                await this.initPrompt();
            } else if (event.key === "ArrowDown") {
                event.preventDefault();
                this.cursor--;
                await this.initPrompt();
            } else if (event.key === "Tab") {
                event.preventDefault();
            }
        });
    }

    /**
     * Creates and inserts a formatted log entry.
     * @param {string} content The text or HTML content to render.
     * @param {boolean} [raw=false] Whether to render content as plain text with preserved whitespace.
     * @returns {void}
     */
    // This description was made by AI.
    #createLogObject(content, raw=false) {
        let fixed_content = content;
        this.logs.push(content);
        let mainDiv = document.createElement("div");
        mainDiv.className = "log";
        let contentItem = document.createElement("span");
        contentItem.className = "content";
        if (raw) {
            contentItem.textContent = fixed_content;
            contentItem.style.whiteSpace = "pre-wrap";
        } else {
            contentItem.innerHTML = fixed_content;
        }

        mainDiv.appendChild(contentItem);
        this.logElement.insertBefore(mainDiv, this.inputElement);
    }

    /**
     * Prints the current prompt and optional command content as a log entry.
     * @param {string} [content=""] Command content to append after the prompt.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async #printPrompt(content=""){
        let combined = `&&${await this.getPrompt()}${content || this.commandInput.value}&&`;
        await this.#printRaw(combined);
    }


    /**
     * Formats and prints a raw console string.
     * @param {string} content The formatted string to print.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async #printRaw(content) {
        const formattedContent = await strutils.formatString(content);
        this.#createLogObject(formattedContent);
    }

    /**
     * Prints a standard console message.
     * @param {string} content The message to print.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async print(content) {
       await this.#printRaw(content);
    }

    /**
     * Prints an error message in red.
     * @param {string} content The error message to print.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async error(content) {
        const error = content;
        const combined = `<span style="color: red;">${error}</span>`;
        await this.#printRaw(combined);
    }

    /**
     * Replaces placeholders in an error template and prints the result.
     * @param {string} subfill The value used to replace each "%s" placeholder.
     * @param {string} error The error template to format.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async raise(subfill, error) {
        await this.error(error.replaceAll("%s", subfill));
    }
    /**
     * Removes all log entries while preserving the command input element.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async clear() {
        for (let i = this.logElement.children.length - 1; i >= 0; i--) {
            let child = this.logElement.children[i];
            if (child !== this.inputElement) {
                this.logElement.removeChild(child);
            }
        }

    }

    /**
     * Resizes the terminal window to fit a mobile visual viewport.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async resizeLog() {
        if (!getMobile()) {
            return;
        }
        let height = window.visualViewport
        ? window.visualViewport.height
        : window.innerHeight; 
    
    
        let pxHeight = height * 0.95;
        this.windowElement.style.height =`${Math.floor(pxHeight)}px`;
        const viewportOffset = window.visualViewport?.offsetTop ?? 0;
        this.windowElement.style.top = `${Math.floor(viewportOffset + height / 2)}px`;
    };

    /**
     * Resizes command input to fit its value and keeps the log scrolled to the bottom.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async #resizeCommandInput() {
        this.commandInput.style.width = Math.max(this.commandInput.value.length, 1) + "ch";
        await this.resizeLog();
        await this.toBottom();
    }
    
    /**
     * Scrolls the log container to its newest entry on the next animation frame.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async toBottom() {
        requestAnimationFrame(() => {
            this.logElement.scrollTop = this.logElement.scrollHeight;
        });
    }

    /**
     * Gets the prompt string for the terminal.
     * @returns {Promise<string>} The prompt text to display.
     */
    // This description was made by AI.
    async getPrompt() {
        return await getPrompt();
    }

    /**
     * Prints the current prompt and command as an entered log line.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async clearPrompt() {
        //For now, this'll just handle the equivalent of an enter
        await this.resizeLog();
        let command = this.commandInput.value.trim();
        let combined = `&&${await this.getPrompt() + command}&&`;
        await this.#printRaw(combined);
    }
    /**
     * Restores the prompt and command input, including command-history navigation.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async initPrompt() {
        this.promptTextElement.textContent = await this.getPrompt();
        this.commandInput.value = "";
        if (this.cursor != 0 && this.cursor <= this.commandHistory.length) {
            let val = this.commandHistory[this.commandHistory.length - this.cursor];
            if (val == undefined) {
                this.cursor = this.commandHistory.length - 1;
                val = "";
            }
            this.commandInput.value = val
        } else {
            this.cursor = 0;
        }
        await this.#resizeCommandInput();
        await this.toBottom();
    }

    /**
     * Executes an entered command while preventing overlapping executions.
     * @param {string} content The raw command text entered by the user.
     * @returns {Promise<void>}
     */
    // This description was made by AI.
    async prompt(content) {
        if (this.isRunning) {
            return;
        }

        this.isRunning = true;
        this.commandInput.disabled = true;
        try {
            await this.#printPrompt();
            this.cursor = 0;
            this.commandInput.value = "";
            await this.#resizeCommandInput();
            await this.onEnter(content);
        } finally {
            this.isRunning = false;
            this.commandInput.disabled = false;
            await this.initPrompt();
        }
    }
}




/** @type {ConsoleObject} */
export let terminal;

/**
 * Initializes the global terminal object and returns it.
 * @param {HTMLDivElement} logElement The element that contains rendered log entries.
 * @param {HTMLTextAreaElement} inputPrompt The container element for command input.
 * @param {HTMLDivElement} windowElement The terminal window element.
 * @param {HTMLElement} inputPromptText The element that renders the active prompt.
 * @param {HTMLTextAreaElement} commandInput The textarea used to enter commands.
 * @param {(rawInput: string) => (void|Promise<void>)} onEnter Handles an entered command.
 * @returns {ConsoleObject} The initialized console object.
 */
// This description was made by AI.
export function initializeTerminal(
    logElement,
    inputPrompt,
    windowElement,
    inputPromptText,
    commandInput,
    onEnter
) {
    terminal = new ConsoleObject(
        logElement,
        inputPrompt,
        windowElement,
        inputPromptText,
        commandInput,
        onEnter
    );
    return terminal;
}