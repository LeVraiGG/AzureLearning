const { app } = require('@azure/functions');
const df = require('durable-functions');

app.http('durableApprovalStarter', {
    route: 'orchestrators/{orchestratorName}',
    extraInputs: [df.input.durableClient()],
    handler: async (request, context) => {
        const client = df.getClient(context);
        const orchestratorName = request.params.orchestratorName;
        const input = await request.text();

        const instanceId = await client.startNew(orchestratorName, { input });

        context.log(`Instance démarrée avec l'ID = '${instanceId}'.`);

        return client.createCheckStatusResponse(request, instanceId);
    }
});