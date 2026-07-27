const df = require("durable-functions");
const moment = require("moment");

df.app.orchestration("approvalOrchestrator", function* (context) {
    // Envoyer la demande d'approbation (ex: email au manager)
    yield context.df.callActivity("sendApprovalRequest", context.df.getInput());

    console.log("J'attend l'aprobation :");

    const deadline = moment.utc(context.df.currentUtcDateTime).add(30, "s");

    const timeoutTask = context.df.createTimer(deadline.toDate());

    // Attendre un événement externe "Approval" (déclenché manuellement ou via une autre fonction)
    const approvalTask = context.df.waitForExternalEvent("ApprovalEvent");

    const winner = yield context.df.Task.any([approvalTask, timeoutTask]);
    if (winner === approvalTask) {
        // success case
        timeoutTask.cancel();

        const approved = approvalTask.result;
        console.log("Reception de l'aprobation :" + approved);

        // Agir selon la décision
        if (approved) {
            yield context.df.callActivity("processApproval", "Approuvé");
        } else {
            yield context.df.callActivity("processApproval", "Refusé");
        }
        console.log(approved ? "Approuvé" : "Refusé");

        return approved ? "Approuvé" : "Refusé";
    }
    else {
        // timeout case
        // Le délai de réponse a expiré
        console.log("Expiré");
        yield context.df.callActivity('processApproval', 'Expiré (pas de réponse à temps)');

        return 'Expiré';
    }
});
