import { fileManager } from "../filesystem/file_system.js";
import { registerAppName } from "../utils/constants.js";


/**
 * Loads a script.
 * @param {string} url 
 */
function loadScript(url) {
    const scr = document.createElement('script');
    scr.type = "module";
    scr.src = url;
    document.body.appendChild(scr);
}
(async () => {
    await fileManager.init();
    //Okay, so this is horrible. But I... bluntly, do not care.

    // @ts-ignore

    const appsDir = fileManager._fileSystem.directories?.find((val) => val.name == "apps");
    for (const app in appsDir.files) {
        let appName = appsDir.files[app].name.replace(appsDir.files[app].extension, "");
        registerAppName(appName);
    }
    

    const dir = fileManager._fileSystem.directories?.find((val) => val.name == "scripts").directories?.find(
        (val) => val.name == "syscalls"
    );

    let fs = dir.files;
    for (const id in fs) {
        // @ts-ignore
        const fi = fs[id];
        if (fi.mime == "text/javascript") {
            try {
                loadScript(`/${fi.path}`);
            } catch (c) {
                console.error(`Error loading module ${fi.name}: ${c}`);
                continue;
            } finally {
                console.log(`Loaded: ${fi.name}`);
            }
        }
    }
})();
