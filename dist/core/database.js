"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("./config");
const logger_1 = require("./logger");
const connectDatabase = async () => {
    try {
        const conn = await mongoose_1.default.connect(config_1.config.MONGO_URI, {
            maxPoolSize: 100, // Optimized for scale
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        logger_1.logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    }
    catch (error) {
        logger_1.logger.error(`❌ MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};
exports.connectDatabase = connectDatabase;
