const df = require('durable-functions');

df.app.activity('processApproval', {
    handler: (input, context) => {
        context.log(`Traitement du résultat : ${input}`);
        // Envoyer un email de confirmation, mettre à jour une base, etc.
        return `Décision traitée : ${input}`;
    }
});