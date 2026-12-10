//@ts-check
/** @typedef {{name: string, directories?: FileSystemDirectory[], files?: FileSystemFile[]}} FileSystemDirectory */
/** @typedef {{name: string, extension?: string, size?: number, path?: string, mime?: string}} FileSystemFile */

import * as apputils from "../apps/apputils.js";
class FileManager {
    /**
     * Creates an uninitialized virtual filesystem manager.
     */
    constructor() {
        /** @type {FileSystemDirectory | null} */
        this._fileSystem = null;
        this._current_dir = "/";
    }

    /**
     * Loads the filesystem metadata and resets the current directory.
     * @returns {Promise<void>}
     */
    async init() {
        this._fileSystem = await this._parseFiles();
        this._current_dir = "/";
    }
    
    /**
     * Fetches and parses filesystem metadata.
     * @returns {Promise<FileSystemDirectory>} Parsed filesystem metadata.
     */
    async _parseFiles() {
        let ans = await fetch("/.fs/fs-metadata.json")
        return await ans.json();
    }

    /**
     * Returns the current directory path.
     * @returns {Promise<string>} The absolute current directory path.
     */
    async getDirectory() {
        return this._current_dir;
    }

    /**
     * Resolves the metadata object for the current directory.
     * @returns {Promise<FileSystemDirectory | null>} The directory object, or null when unavailable.
     */
    async _getCurrentDirectory() {
        if (this._fileSystem === null) {
            return null;
        }

        let directory = this._fileSystem;
        const parts = this._current_dir.split("/").filter(Boolean);

        for (const part of parts) {
            if (!Array.isArray(directory.directories)) {
                return null;
            }

            const child = directory.directories.find((/** @type {FileSystemDirectory} */ item) => item.name === part);
            if (child === undefined) {
                return null;
            }
            directory = child;
        }

        return directory;
    }

    /**
     * Checks whether a file exists at a relative or absolute path.
     * @param {string} path - The path to check.
     * @returns {Promise<boolean>} Whether the file exists.
     */
    async fileExists(path) {
        if (typeof path !== "string" || path.length === 0 || this._fileSystem === null) {
            return false;
        }

        const pathParts = path.split("/");
        const fileName = pathParts.pop();
        if (fileName === undefined || fileName === "" || fileName === "." || fileName === "..") {
            return false;
        }

        const currentParts = this._current_dir.split("/").filter(Boolean);
        const targetParts = path.startsWith("/") ? [] : [...currentParts];

        for (const part of pathParts) {
            if (part === "" || part === ".") {
                continue;
            }
            if (part === "..") {
                if (targetParts.length === 0) {
                    return false;
                }
                targetParts.pop();
                continue;
            }
            targetParts.push(part);
        }

        let directory = this._fileSystem;
        for (const part of targetParts) {
            if (!Array.isArray(directory.directories)) {
                return false;
            }

            const child = directory.directories.find((/** @type {FileSystemDirectory} */ item) => item.name === part);
            if (child === undefined) {
                return false;
            }
            directory = child;
        }

        return Array.isArray(directory.files)
            && /** @type {FileSystemFile[]} */ (directory.files).some((/** @type {FileSystemFile} */ file) => file.name === fileName);
    }
    /**
     * Reads a text file at a relative or absolute path.
     * @param {string} path - The file path to read.
     * @returns {Promise<string | null>} The file text, or null when unavailable.
     */
    async readFile(path) {
        if (!(await this.fileExists(path))) {
            return null;
        }

        const pathParts = path.split("/");
        const fileName = pathParts.pop();
        if (fileName === undefined) {
            return null;
        }
        const currentParts = this._current_dir.split("/").filter(Boolean);
        const targetParts = path.startsWith("/") ? [] : [...currentParts];

        for (const part of pathParts) {
            if (part === "" || part === ".") {
                continue;
            }
            if (part === "..") {
                targetParts.pop();
                continue;
            }
            targetParts.push(part);
        }

        targetParts.push(fileName);
        const response = await fetch("/" + targetParts.join("/"));
        if (!response.ok) {
            return null;
        }

        return await response.text();
    }

    /**
     * Changes the current directory using a relative or absolute path.
     * @param {string} path - The directory path to enter.
     * @returns {Promise<boolean>} Whether the directory change succeeded.
     */
    async setDirectory(path) {
        if (typeof path !== "string" || path.length === 0 || this._fileSystem === null) {
            return false;
        }

        const currentParts = this._current_dir.split("/").filter(Boolean);
        const targetParts = path.startsWith("/") ? [] : [...currentParts];

        for (const part of path.split("/")) {
            if (part === "" || part === ".") {
                continue;
            }
            if (part === "..") {
                if (targetParts.length === 0) {
                    return false;
                }
                targetParts.pop();
                continue;
            }
            targetParts.push(part);
        }

        let directory = this._fileSystem;
        for (const part of targetParts) {
            const child = /** @type {FileSystemDirectory[]} */ (directory.directories).find((/** @type {FileSystemDirectory} */ item) => item.name === part);
            if (child === undefined) {
                return false;
            }
            directory = child;
        }

        this._current_dir = "/" + targetParts.join("/");
        return true;
    }
}



/** @type {FileManager} */
export let fileManager;
/**
 * Initializes the exported file manager when the module loads.
 * @returns {Promise<void>}
 */
(async function (){
    fileManager = new FileManager();
    await fileManager.init();
})();

apputils.createCallback("moakdoge:get-file-path", async function (ctx) {
    // This function was modified by AI.
    // ai-fix: return the path string expected by communicate.getCurrentPath
    return {path: await fileManager.getDirectory()};
});

apputils.createCallback("moakdoge:set-file-path", async function (ctx) {
   let newDir = ctx.args.path;
   await fileManager.setDirectory(newDir);
});