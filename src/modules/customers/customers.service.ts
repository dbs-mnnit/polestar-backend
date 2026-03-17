import { Readable } from 'stream';
import csvParser from 'csv-parser';
import { Customer, ICustomer } from './customers.model';
import { Sequence } from '../campaigns/sequence.model';
import { SequenceService } from '../campaigns/sequence.service';

export class CustomersService {
    static async createCustomer(businessId: string, data: Partial<ICustomer>) {
        const customer = await Customer.create({ ...data, businessId });

        // Trigger automated sequences
        const sequences = await Sequence.find({ businessId, trigger: 'new_customer', isActive: true });
        for (const seq of sequences) {
            await SequenceService.enrollCustomer(seq._id.toString(), customer._id.toString());
        }

        return customer;
    }

    static async getCustomers(businessId: string, filters: any = {}, limit: number = 50, skip: number = 0) {
        const query: any = { businessId };

        if (filters.name) query.name = { $regex: filters.name, $options: 'i' };
        if (filters.email) query.email = { $regex: filters.email, $options: 'i' };
        if (filters.phone) query.phone = { $regex: filters.phone, $options: 'i' };
        if (filters.gender) query.gender = filters.gender;
        if (filters.countryCode) query.countryCode = filters.countryCode;

        return await Customer.find(query).limit(limit).skip(skip).sort({ createdAt: -1 });
    }

    static async updateCustomer(businessId: string, customerId: string, data: Partial<ICustomer>) {
        const customer = await Customer.findOneAndUpdate(
            { _id: customerId, businessId },
            data,
            { new: true, runValidators: true }
        );
        if (!customer) {
            throw { statusCode: 404, message: 'Customer not found' };
        }
        return customer;
    }

    static async deleteCustomer(businessId: string, customerId: string) {
        const deleted = await Customer.findOneAndDelete({ _id: customerId, businessId });
        if (!deleted) {
            throw { statusCode: 404, message: 'Customer not found' };
        }
        return deleted;
    }

    static async processBulkUpload(businessId: string, fileBuffer: Buffer): Promise<any> {
        return new Promise((resolve, reject) => {
            const results: any[] = [];
            const stream = Readable.from(fileBuffer);

            stream
                .pipe(csvParser())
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
                            await Customer.insertMany(batch, { ordered: false });
                            insertedCount += batch.length;
                        }
                        resolve({ processed: results.length, inserted: insertedCount });
                    } catch (error) {
                        reject(error);
                    }
                })
                .on('error', (error) => reject(error));
        });
    }

    static async getCSVExport(businessId: string) {
        return await Customer.find({ businessId }).lean();
    }
}
