import { CommandManager } from "./commands.js";
import { ConsoleObject } from "../ui/console.js";

//@ts-check
export class CommandContext {
    /**
     * Creates the execution context passed to command callbacks.
     * @param {string} command - The invoked command name.
     * @param {string[]} args - The parsed command arguments.
     * @param {ConsoleObject} terminal - The terminal instance executing the command.
     * @param {CommandManager} manager - The command manager handling the invocation.
     */
    constructor (command, args, terminal, manager) {
        /** @type {string} */
        this.command = command;
        /** @type {string[]} */
        this.args = args;
        /** @type {ConsoleObject} */
        this.terminal = terminal;
        /** @type {CommandManager} */
        this.manager = manager;
    }
}