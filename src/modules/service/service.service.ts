import { Appointment, IAppointment } from './appointment.model';
import { JobCard, IJobCard } from './job-card.model';
import mongoose from 'mongoose';

export class ServiceService {
    static async createAppointment(businessId: string, data: any) {
        return await Appointment.create({ ...data, businessId });
    }

    static async getAppointments(businessId: string) {
        return await Appointment.find({ businessId }).sort({ scheduledAt: 1 }).populate('customerId');
    }

    static async convertToJobCard(businessId: string, appointmentId: string) {
        const appointment = await Appointment.findOne({ _id: appointmentId, businessId });
        if (!appointment) throw { statusCode: 404, message: 'Appointment not found' };

        appointment.status = 'completed';
        await appointment.save();

        return await JobCard.create({
            businessId,
            customerId: appointment.customerId,
            appointmentId: appointment._id,
            currentStage: 'received',
            stages: [{ name: 'received', completedAt: new Date() }]
        });
    }

    static async updateJobCardStage(businessId: string, jobCardId: string, stage: string) {
        const jobCard = await JobCard.findOne({ _id: jobCardId, businessId });
        if (!jobCard) throw { statusCode: 404, message: 'Job Card not found' };

        jobCard.currentStage = stage;
        jobCard.stages.push({ name: stage as any, completedAt: new Date() });
        return await jobCard.save();
    }
}
