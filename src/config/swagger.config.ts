import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'PoleStar API',
            version: '1.0.0',
            description: 'Enterprise-grade Marketing Automation Platform API',
            contact: {
                name: 'PoleStar Support',
                email: 'support@polestar.com',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000/api/v1',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./src/modules/**/*.route.ts', './src/modules/**/*.model.ts'], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);
