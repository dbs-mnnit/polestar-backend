import { app } from './app';
import { config } from './core/config';
import { connectDatabase } from './core/database';
import { logger } from './core/logger';
import { SeedService } from './modules/admin/seed.service';

import { startLifecycleWorker } from './workers/lifecycle/lifecycle.worker';

const startServer = async () => {
    try {
        await connectDatabase();
        await SeedService.initializeRBAC();
        // Initialize workers
        startLifecycleWorker();

        app.listen(config.PORT, () => {
            logger.info(`🚀 Server running on port ${config.PORT}`);
        });
    } catch (error) {
        logger.error(error, 'Failed to start server');
        process.exit(1);
    }
};

startServer();
