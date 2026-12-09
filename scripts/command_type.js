//@ts-check
import { CommandContext } from "./ctx.js";
export class MainCommand {
    /**
     * Creates a command definition and initializes its alias list.
     * @param {string} name - The command name.
     * @param {string} description - A description of the command.
     * @param {string} author - The command author.
     * @param {(ctx: CommandContext) => void | Promise<void>} callback - Executes the command.
     * @param {boolean} hidden - Whether the command is hidden from listings.
     */
    constructor(name, description, author, callback, hidden) {
        this.name = name;
        this.description = description;
        this.author = author;
        this.callback = callback;
        this.hidden = hidden;
        /** @type {string[]} */
        this.aliases = [];
    }

    /**
     * Returns a readable summary of the command definition.
     * @returns {string} The command name, visibility, description, author, and aliases.
     */
    toString() {
        return `${this.name}: (hidden: ${this.hidden ? "yes" : "no"}, description="${this.description}", author="${this.author}", aliases=${String(this.aliases)})`;
    }
}