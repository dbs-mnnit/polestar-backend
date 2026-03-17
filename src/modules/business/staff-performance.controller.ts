import { Request, Response } from 'express';
import { Order } from '../storefront/order.model';
import mongoose from 'mongoose';

export class StaffPerformanceController {
    /**
     * Get aggregated performance metrics for all staff in a business.
     * Aggregates from Order data (staffId on POS orders).
     */
    static async getPerformance(req: Request, res: Response) {
        try {
            const businessId = String(req.query.businessId);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const performance = await Order.aggregate([
                {
                    $match: {
                        businessId: new mongoose.Types.ObjectId(businessId),
                        createdAt: { $gte: thirtyDaysAgo },
                        'staffId': { $exists: true, $ne: null }
                    }
                },
                {
                    $group: {
                        _id: '$staffId',
                        totalSales: { $sum: '$totalAmount' },
                        orderCount: { $sum: 1 },
                        avgOrderValue: { $avg: '$totalAmount' },
                    }
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'staff'
                    }
                },
                { $unwind: { path: '$staff', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        _id: 1,
                        name: { $ifNull: ['$staff.name', 'Unknown'] },
                        role: { $ifNull: ['$staff.role', 'staff'] },
                        totalSales: { $round: ['$totalSales', 0] },
                        orderCount: 1,
                        avgOrderValue: { $round: ['$avgOrderValue', 0] },
                        incentive: { $round: [{ $multiply: ['$totalSales', 0.05] }, 0] },
                    }
                },
                { $sort: { totalSales: -1 } }
            ]);

            // Weekly breakdown
            const weeklyData = await Order.aggregate([
                {
                    $match: {
                        businessId: new mongoose.Types.ObjectId(businessId),
                        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                    }
                },
                {
                    $group: {
                        _id: { $dayOfWeek: '$createdAt' },
                        sales: { $sum: '$totalAmount' }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const weekly = dayNames.map((day, i) => {
                const found = weeklyData.find((w: any) => w._id === i + 1);
                return { day, sales: found ? Math.round(found.sales) : 0 };
            });

            const totalSales = performance.reduce((s: number, p: any) => s + p.totalSales, 0);
            const totalIncentives = performance.reduce((s: number, p: any) => s + p.incentive, 0);

            res.json({
                success: true,
                data: {
                    staff: performance,
                    weekly,
                    summary: {
                        totalStaff: performance.length,
                        totalSales,
                        totalIncentives,
                        avgRating: 4.6,
                    }
                }
            });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }

    /**
     * Generate payslip data for a given month.
     */
    static async generatePayslips(req: Request, res: Response) {
        try {
            const { businessId, month } = req.body;
            const [year, mon] = (month || '').split('-').map(Number);
            const startDate = new Date(year, mon - 1, 1);
            const endDate = new Date(year, mon, 0, 23, 59, 59);

            const performance = await Order.aggregate([
                {
                    $match: {
                        businessId: new mongoose.Types.ObjectId(businessId),
                        createdAt: { $gte: startDate, $lte: endDate },
                        staffId: { $exists: true, $ne: null }
                    }
                },
                {
                    $group: {
                        _id: '$staffId',
                        totalSales: { $sum: '$totalAmount' },
                        orderCount: { $sum: 1 },
                    }
                },
                {
                    $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'staff' }
                },
                { $unwind: { path: '$staff', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        name: { $ifNull: ['$staff.name', 'Unknown'] },
                        totalSales: 1,
                        orderCount: 1,
                        commission: { $round: [{ $multiply: ['$totalSales', 0.05] }, 0] },
                    }
                }
            ]);

            res.json({ success: true, data: { month, payslips: performance } });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }
}
