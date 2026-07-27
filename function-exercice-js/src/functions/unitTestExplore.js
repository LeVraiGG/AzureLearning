const { app } = require('@azure/functions');

async function unitTestExploreHandler(request, context) {
    const name = request.query.get('name') || (await request.text()) || 'world';
    return { status: 200, body: `Hello, ${name}!` };
}

app.http('unitTestExplore', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: unitTestExploreHandler
});

module.exports = { unitTestExploreHandler };