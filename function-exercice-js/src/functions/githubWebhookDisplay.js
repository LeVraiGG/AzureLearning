const { app } = require('@azure/functions');

const crypto = require('crypto');

const GITHUB_SECRET = process.env.GITHUB_WEBHOOK_SECRET;

function verifySignature(payloadBody, signatureHeader) {
    if (!signatureHeader) {
        return false;
    }

    const hmac = crypto.createHmac('sha256', GITHUB_SECRET);
    const digest = 'sha256=' + hmac.update(payloadBody).digest('hex');

    const digestBuffer = Buffer.from(digest);
    const signatureBuffer = Buffer.from(signatureHeader);

    if (digestBuffer.length !== signatureBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(digestBuffer, signatureBuffer);
}

app.http('githubWebhookDisplay', {
    methods: ['POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        const rawBody = await request.text();
        const signature = request.headers.get('x-hub-signature-256');
        const eventType = request.headers.get('x-github-event');

        // Vérification de sécurité
        if (GITHUB_SECRET && !verifySignature(rawBody, signature)) {
            context.log('Signature invalide !');
            return { status: 401, body: 'Signature invalide' };
        }

        const payload = JSON.parse(rawBody);

        context.log(`Événement GitHub reçu : ${eventType}`);

        switch (eventType) {
            case 'push':
                context.log(`Push sur la branche : ${payload.ref}`);
                context.log(`Par : ${payload.pusher?.name}`);
                break;
            case 'pull_request':
                context.log(`Pull request ${payload.action} : #${payload.number}`);
                break;
            case 'issues':
                context.log(`Issue ${payload.action} : ${payload.issue?.title}`);
                break;
            default:
                context.log('Type d\'événement non géré spécifiquement.');
        }

        return { status: 200, body: 'Webhook reçu avec succès' };
    }
});
