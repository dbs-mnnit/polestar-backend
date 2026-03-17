"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomersService = void 0;
const stream_1 = require("stream");
const csv_parser_1 = __importDefault(require("csv-parser"));
const customers_model_1 = require("./customers.model");
const sequence_model_1 = require("../campaigns/sequence.model");
const sequence_service_1 = require("../campaigns/sequence.service");
class CustomersService {
    static async createCustomer(businessId, data) {
        const customer = await customers_model_1.Customer.create({ ...data, businessId });
        // Trigger automated sequences
        const sequences = await sequence_model_1.Sequence.find({ businessId, trigger: 'new_customer', isActive: true });
        for (const seq of sequences) {
            await sequence_service_1.SequenceService.enrollCustomer(seq._id.toString(), customer._id.toString());
        }
        return customer;
    }
    static async getCustomers(businessId, filters = {}, limit = 50, skip = 0) {
        const query = { businessId };
        if (filters.name)
            query.name = { $regex: filters.name, $options: 'i' };
        if (filters.email)
            query.email = { $regex: filters.email, $options: 'i' };
        if (filters.phone)
            query.phone = { $regex: filters.phone, $options: 'i' };
        if (filters.gender)
            query.gender = filters.gender;
        if (filters.countryCode)
            query.countryCode = filters.countryCode;
        return await customers_model_1.Customer.find(query).limit(limit).skip(skip).sort({ createdAt: -1 });
    }
    static async updateCustomer(businessId, customerId, data) {
        const customer = await customers_model_1.Customer.findOneAndUpdate({ _id: customerId, businessId }, data, { new: true, runValidators: true });
        if (!customer) {
            throw { statusCode: 404, message: 'Customer not found' };
        }
        return customer;
    }
    static async deleteCustomer(businessId, customerId) {
        const deleted = await customers_model_1.Customer.findOneAndDelete({ _id: customerId, businessId });
        if (!deleted) {
            throw { statusCode: 404, message: 'Customer not found' };
        }
        return deleted;
    }
    static async processBulkUpload(businessId, fileBuffer) {
        return new Promise((resolve, reject) => {
            const results = [];
            const stream = stream_1.Readable.from(fileBuffer);
            stream
                .pipe((0, csv_parser_1.default)())
                .on('data', (data) => {
                // Normalize CSV data row mapping to the schema
                if (data.email || data.phone) {
                    results.push({
                        businessId,
                        name: data.name || '',
                        phone: data.phone || '',
                        countryCode: data.countryCode || '',
                        email: data.email || '',
                        gender: data.gender || '',
                    });
                }
            })
                .on('end', async () => {
                try {
                    // Write results in batches of 1000 to prevent memory exhaustion
                    const BATCH_SIZE = 1000;
                    let insertedCount = 0;
                    for (let i = 0; i < results.length; i += BATCH_SIZE) {
                        const batch = results.slice(i, i + BATCH_SIZE);
                        await customers_model_1.Customer.insertMany(batch, { ordered: false });
                        insertedCount += batch.length;
                    }
                    resolve({ processed: results.length, inserted: insertedCount });
                }
                catch (error) {
                    reject(error);
                }
            })
                .on('error', (error) => reject(error));
        });
    }
    static async getCSVExport(businessId) {
        return await customers_model_1.Customer.find({ businessId }).lean();
    }
}
exports.CustomersService = CustomersService;
