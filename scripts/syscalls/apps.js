//@ts-check
import * as apputils from "../apps/apputils.js";
import * as appobj from "../apps/activeapp.js";
import * as constants from "../utils/constants.js";

apputils.createCallback("moakdoge:close", async (ctx) => {
    await ctx.app.close();
});

apputils.createCallback("moakdoge:launch-app", async (ctx) => {
    let value = ctx.args.value;
    let params = ctx.args.params;
    await new appobj.ActiveApp(value, params).init();
});



apputils.createCallback("moakdoge:get-user", async (ctx) => {
    return constants.getUsername();
});
apputils.createCallback("moakdoge:get-hostname", async (ctx) => {
    return constants.getHostname();
});

apputils.createCallback("moakdoge:set-user", async (ctx) => {
    const name = ctx.args.name;
    constants.setUsername(name);

});
apputils.createCallback("moakdoge:set-hostname", async (ctx) => {
    const hostname = ctx.args.hostname;
    constants.setHostname(hostname);
});

apputils.createCallback("moakdoge:get-app-names", async (ctx) => {
    return constants.getAppNames();
})