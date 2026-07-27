const { app, input } = require('@azure/functions');

const cosmosInput = input.cosmosDB({
    connectionStringSetting: 'CosmosDB',
    databaseName: 'BookmarksDB',
    containerName: 'Bookmarks',
    sqlQuery: 'SELECT * FROM c'
});

app.http('readDataDb', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    extraInputs: [cosmosInput],
    handler: async (req, context) => {
        const searchText = req.query.get('text') || await req.text();

        if (!searchText) {
            return { status: 400, body: "Veuillez fournir un paramètre 'text'." };
        }

        const documents = context.extraInputs.get(cosmosInput);
        const foundDocuments = documents.filter(e => e.id == searchText || e.url == searchText);
        if (foundDocuments.length == 0) {
            return { status: 404, body: "Aucun élément ne contient le texte indiqué en paramètre." };
        }

        context.log(`Trouvé : ${foundDocuments.length}`);
        return { status: 200, body: JSON.stringify(foundDocuments) };
    }
});
