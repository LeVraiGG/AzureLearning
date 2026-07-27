const df = require("durable-functions");
const moment = require("moment");

df.app.orchestration("timerTestOrchestrator", function* (context) {
    console.log("Début du timer de test");
    const deadline = moment.utc(context.df.currentUtcDateTime).add(10, "s");
    yield context.df.createTimer(deadline.toDate());
    console.log("Timer terminé !");
    return "OK";
});