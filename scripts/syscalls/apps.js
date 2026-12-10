//@ts-check
import * as apputils from "../apps/apputils.js";
import * as appobj from "../apps/activeapp.js";

apputils.createCallback("moakdoge:close", async (ctx) => {
    await ctx.app.close();
});

apputils.createCallback("moakdoge:launch-app", async (ctx) => {
    let value = ctx.args.value;
    let params = ctx.args.params;
    await new appobj.ActiveApp(value, params).init();
});

