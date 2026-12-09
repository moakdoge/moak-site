//@ts-check
import { terminal, initializeTerminal, ConsoleObject } from "./console.js"
import { CommandManager } from './commands.js';
import {getMobile} from "./constants.js";
import { formatString } from "./strings.js";
import { createWindow, registerWindow, alertUser } from "./window_utils.js";
/**
 * Dynamically creates, mounts, and initializes a new terminal window.
 *
 * @param {number} [x=80] - Initial X position.
 * @param {number} [y=80] - Initial Y position.
 * @param {string} [title="Terminal"] - The window title.
 * @param {CommandManager | null} [copyCommands=null] - Commands to copy into the new terminal, or null for a new manager.
 * @returns {Promise<{windowElement: HTMLDivElement, win: void, terminal: ConsoleObject, commands: CommandManager}>} The terminal window and associated objects.
 */
export async function createTerminalWindow(
    x = 80,
    y = 80,
    title = "Terminal",
    copyCommands = null
) {

    // 1. Create the base window
    const windowElement = await createWindow(x, y, title);

    // 2. Build and inject the terminal DOM structure
    const contentContainer = windowElement.querySelector(".window-content") || windowElement;
    contentContainer.insertAdjacentHTML("beforeend", `
        <div class="info-section">
            <p>moakdoge.dev</p>
        </div>
        <div class="term-log" id="term-log">
            <div class="input" id="input-prompt">
                <span class="prompt" id="prompt-text">${prompt}</span>
                <input class="command-box" id="command-input" value="${'work'}" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off">
            </div
        </div>
    `);

    /**
     * Resizes the terminal and executes a raw prompt input.
     * @param {string} rawInput - The command input entered by the user.
     * @returns {Promise<void>}
     */
    async function submitPrompt(rawInput) {
        await terminal.resizeLog();
        const terminalWindow = /** @type {HTMLDivElement & {_commands: CommandManager}} */ (windowElement);
        let success = await terminalWindow._commands.run(rawInput);
        if (!success) {
            await terminal.raise(rawInput, "Command %s is not found.");
        }

        await terminal.toBottom();
    }



    // 3. Query elements scoped to THIS window instance
    const titleBar = /** @type {HTMLDivElement} */ (windowElement.querySelector(".title-bar"));
    const closeButton = /** @type {HTMLButtonElement} */ (windowElement.querySelector(".close-button"));
    const terminalLog = /** @type {HTMLDivElement} */ (windowElement.querySelector(".term-log"));
    const inputPrompt = /** @type {HTMLDivElement} */ (windowElement.querySelector(".input"));
    const inputPromptText = /** @type {HTMLElement} */ (windowElement.querySelector(".prompt"));
    const commandInput = /** @type {HTMLInputElement} */ (windowElement.querySelector(".command-box"));
    let terminal = initializeTerminal(terminalLog,inputPrompt, windowElement, inputPromptText, commandInput, submitPrompt);
    // 4. Register window & custom close behavior
    const win = registerWindow(windowElement, titleBar, closeButton);

    
    let commands = new CommandManager(terminal);
    if (copyCommands) {
        commands.commands = copyCommands.commands;
    }
    
    /** @type {HTMLDivElement & {_commands: CommandManager}} */ (windowElement)._commands = commands;


    // 6. Handle mobile layout & viewport listeners
    if (getMobile()) {
        windowElement.style.width = "100%";
        windowElement.style.height = "80%";
        document.documentElement.style.setProperty("--mobile-visible", "none");
        terminal.resizeLog();

        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", () => terminal.resizeLog());
            window.visualViewport.addEventListener("scroll", () => terminal.resizeLog());
        }
    }

    terminal.initPrompt();
    /**
     * Focuses the command input when the terminal log is clicked.
     * @param {MouseEvent} e - The click event.
     * @returns {void}
     */
    terminalLog.addEventListener("click", (e) => {
    if (document.activeElement != commandInput) {
        commandInput.focus({ preventScroll: true });
    }

})
    /**
     * Executes a command selected from terminal link text.
     * @param {MouseEvent} e - The window click event.
     * @returns {Promise<void>}
     */
    windowElement.addEventListener('click', async (e) => {
        const cmdElement = /** @type {Element} */ (e.target).closest('.command-text');
        if (cmdElement) {
            e.preventDefault();
            const command = /** @type {HTMLElement & {dataset: DOMStringMap}} */ (cmdElement).dataset.command || cmdElement.textContent;
            commandInput.value = String(command).trim();
            if (getMobile()) {
                await terminal.toBottom();
            }
            await terminal.prompt(commandInput.value); 2
            await terminal.initPrompt();
        }
    })


    return {windowElement: windowElement, win:win, terminal:terminal, commands: commands};
}

/** @type {CommandManager} */
let commands;
export let defaultTerminal = await createTerminalWindow();
commands = defaultTerminal.commands;
/**
 * Returns the current default terminal command manager.
 * @returns {CommandManager} The default command manager.
 */
export let getCommands = () => {return commands;};



