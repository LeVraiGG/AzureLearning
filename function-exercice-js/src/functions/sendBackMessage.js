const { app } = require('@azure/functions');

app.http('sendBackMessage', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: async (req, context) => {
        context.log(`Http function processed request for url "${req.url}"`);

        const name = req.query.get('name') || await req.text() || 'world';

        const res = {
            body: `Hello, ${name}! Cette fonction HTTP a été exécutée avec succès.`
        };

        return res;
    }
});
