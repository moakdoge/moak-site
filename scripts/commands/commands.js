//@ts-check
import { MainCommand } from "./command_type.js";
import * as strutils from "../utils/strings.js";
import { ConsoleObject } from "../ui/console.js";
import { CommandContext } from "./ctx.js";

export class CommandManager {
    /**
     * Creates a command manager associated with a terminal.
     * @param {ConsoleObject} term - The terminal used to execute commands.
     */
    constructor(term) {
        /** @type {MainCommand[]} */
        this.commands = []
        /** @type {ConsoleObject} */
        this.terminal = term;
    }

    /**
     * Registers a core command and stores it in the command list.
     * @param {string} name - The command name.
     * @param {string} description - A description of the command.
     * @param {string} author - The command author.
     * @param {(ctx: CommandContext) => void | Promise<void>} callback - Executes the command.
     * @param {boolean} [hidden=false] - Whether the command is hidden from listings.
     * @returns {Promise<void>}
     */
    async register(name, description, author, callback, hidden = false) {
        let tmpCommand = new MainCommand(name, description, author, callback, hidden);
        this.commands.push(tmpCommand);
    }

    /**
     * Registers a command that prints or expands static text.
     * @param {string} name - The command name.
     * @param {string} content - Text or a message identifier to display.
     * @param {boolean} [hidden=true] - Whether the command is hidden from listings.
     * @param {string} [description="We don't know..."] - A description of the command.
     * @param {string} [author="N/A"] - The command author.
     * @returns {Promise<void>}
     */
    async registerText(name, content, hidden = true, description = "We don't know...", author = "N/A") {
        if (content.startsWith("$message")) {
            content = String(content).replace("$message", "");
            content = content.trim();

            content = await strutils.loadMessage(content);
        }
        let term = this.terminal
        
        /**
         * Prints the registered text through the command context terminal.
         * @param {CommandManager} ctx - The command manager passed to the callback.
         * @returns {Promise<void>}
         */
        async function callback(ctx) {
            await ctx.terminal.print(content);
        }
        // @ts-ignore
        let tmpCommand = new MainCommand(name, description, author, callback, hidden);
        this.commands.push(tmpCommand);
    }

    /**
     * Finds a command by its name or an alias.
     * @param {string} cmd - The command name or alias to find.
     * @returns {Promise<MainCommand | null>} The matching command, or null when absent.
     */
    async find(cmd) {
        for (let i = 0; i < this.commands.length; i++) {
            let command = this.commands[i];
            if (command.name == cmd) {
                return command;
            }
            if (command.aliases.includes(cmd)) {
                return command;
            }
        }
        return null;
    }
    /**
     * Adds an alias to an existing command.
     * @param {string} alias - The alias to add.
     * @param {string} command - The command name to update.
     * @returns {Promise<void>}
     */
    async createAlias(alias, command) {
        let found = await this.find(command);
        if (found) {
            found.aliases.push(alias);
        }
    }


    /**
     * Resolves and executes a parsed command invocation.
     * @param {string[]} args - Parsed command name and arguments.
     * @param {boolean} [addToHistory=true] - Whether to append the invocation to history.
     * @returns {Promise<boolean>} Whether a matching command was executed.
     */
    async #run(args, addToHistory = true) {
        let commandName = args[0];
        if (addToHistory) {
            this.terminal.commandHistory.push(args.join(" "));
        }
        let found = await this.find(commandName);
        if (found) {
            try {
                let ctx = new CommandContext(
                    commandName, args, this.terminal, this
                );
                await found.callback(ctx);
            } catch (c) {
                await this.terminal.raise(String(c), "Could not find command %s");
            }
            return true;
        }
        return false;
    }


    /**
     * Parses and executes a raw command input string.
     * @param {string} input - The raw command input.
     * @param {boolean} [addToHistory=true] - Whether to append the invocation to history.
     * @returns {Promise<boolean>} Whether a matching command was executed.
     */
    async run(input, addToHistory = true) {
        let parts = await strutils.processCommandInput(input);
        return await this.#run(parts, addToHistory);
    }


}