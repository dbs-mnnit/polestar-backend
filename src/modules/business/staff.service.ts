import { Order } from '../storefront/order.model';
import { Business } from '../business/business.model';
import mongoose from 'mongoose';

export class StaffService {
    /**
     * Calculates monthly incentives for all staff in a business.
     */
    static async getMonthlyIncentives(businessId: string, month: number, year: number) {
        const business = await Business.findById(businessId);
        if (!business) throw { statusCode: 404, message: 'Business not found' };

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        // Group orders by staffId
        const records = await Order.aggregate([
            {
                $match: {
                    businessId: new mongoose.Types.ObjectId(businessId),
                    paymentStatus: 'paid',
                    staffId: { $exists: true, $ne: null },
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: "$staffId",
                    totalSales: { $sum: "$totalAmount" },
                    orderCount: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "staffDetails"
                }
            },
            { $unwind: "$staffDetails" }
        ]);

        const rule = business.teamConfig?.incentiveRules || { type: 'percentage', value: 0 };

        return records.map(record => {
            let incentive = 0;
            if (rule.type === 'percentage') {
                incentive = (record.totalSales * rule.value) / 100;
            } else if (rule.type === 'fixed') {
                incentive = record.orderCount * rule.value;
            }

            return {
                staffId: record._id,
                name: record.staffDetails.name,
                totalSales: record.totalSales,
                orderCount: record.orderCount,
                incentiveAmount: Math.round(incentive * 100) / 100,
                ruleApplied: rule.type === 'percentage' ? `${rule.value}% of sales` : `${rule.value} flat per order`
            };
        });
    }
}
