const df = require("durable-functions");

df.app.activity("sendApprovalRequest", {
    handler: (input) => {
        console.log(`Envoi d'une demande d'approbation pour : ${input}`);
        // Cas réel : envoyer un vrai email (SendGrid, Outlook via Microsoft Graph, etc.)
    }
});