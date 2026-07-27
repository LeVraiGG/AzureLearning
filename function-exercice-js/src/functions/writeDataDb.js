const { app, output, input } = require('@azure/functions');

const cosmosInput = input.cosmosDB({
    connectionStringSetting: 'CosmosDB',
    databaseName: 'BookmarksDB',
    containerName: 'Bookmarks',
    sqlQuery: 'SELECT * FROM c'
});

const cosmosOutput = output.cosmosDB({
    connectionStringSetting: 'CosmosDB',
    databaseName: 'BookmarksDB',
    containerName: 'Bookmarks',
    createIfNotExists: false

});

app.http('writeDataDb', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    extraInputs: [cosmosInput],
    extraOutputs: [cosmosOutput],
    handler: async (req, context) => {
        let id, url;

        if (req.method === 'GET') {
            id = req.query.get('id');
            url = req.query.get('url');
        } else {
            // POST : lire le body UNE SEULE FOIS, en JSON
            const body = await req.json();
            id = body.id;
            url = body.url;
        }

        if (!url) {
            return { status: 400, body: "Veuillez fournir au moins le paramètre 'url'." };
        }

        const documents = context.extraInputs.get(cosmosInput);

        // Génèrer un ID automatiquement si non fourni et gestion des conflicts (id existant)
        if (id) {
            const conflict = documents.find(d => d.id === id);
            if (conflict) {
                return {
                    status: 409, // Conflict
                    body: `Un document avec l'id '${id}' existe déjà. Utilisez un autre id ou laissez-le vide pour générer un id automatique.`
                };
            }
        } else {
            id = crypto.randomUUID();
        }

        const newDocument = { id, url };

        context.extraOutputs.set(cosmosOutput, newDocument);

        // Ajouter manuellement le nouveau document pour le retour
        const allDocuments = [...documents, newDocument];

        return { status: 201, body: JSON.stringify(allDocuments) };
    }
});
