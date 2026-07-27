const { unitTestExploreHandler } = require('../src/functions/unitTestExplore');

test('renvoie un message personnalisé avec le paramètre name', async () => {
    const mockRequest = {
        query: new Map([['name', 'Guillaume']]),
        text: async () => ''
    };
    const mockContext = { log: () => { } };

    const response = await unitTestExploreHandler(mockRequest, mockContext);

    expect(response.status).toBe(200);
    expect(response.body).toBe('Hello, Guillaume!');
});

test('renvoie "world" par défaut sans paramètre', async () => {
    const mockRequest = {
        query: new Map(),
        text: async () => ''
    };
    const mockContext = { log: () => { } };

    const response = await unitTestExploreHandler(mockRequest, mockContext);

    expect(response.body).toBe('Hello, world!');
});