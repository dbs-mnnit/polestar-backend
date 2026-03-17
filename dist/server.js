"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const config_1 = require("./core/config");
const database_1 = require("./core/database");
const logger_1 = require("./core/logger");
const seed_service_1 = require("./modules/admin/seed.service");
const lifecycle_worker_1 = require("./workers/lifecycle/lifecycle.worker");
const startServer = async () => {
    try {
        await (0, database_1.connectDatabase)();
        await seed_service_1.SeedService.initializeRBAC();
        // Initialize workers
        (0, lifecycle_worker_1.startLifecycleWorker)();
        app_1.app.listen(config_1.config.PORT, () => {
            logger_1.logger.info(`🚀 Server running on port ${config_1.config.PORT}`);
        });
    }
    catch (error) {
        logger_1.logger.error(error, 'Failed to start server');
        process.exit(1);
    }
};
startServer();
