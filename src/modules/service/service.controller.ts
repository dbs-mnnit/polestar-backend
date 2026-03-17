import { Request, Response, NextFunction } from 'express';
import { ServiceService } from './service.service';
import { BusinessService } from '../business/business.service';
import { APIResponse } from '../../utils/response';

export class ServiceController {
    static async createAppointment(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ServiceService.createAppointment(business._id.toString(), req.body);
            APIResponse.success(res, result, 'Appointment booked', 201);
        } catch (error) {
            next(error);
        }
    }

    static async getAppointments(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ServiceService.getAppointments(business._id.toString());
            APIResponse.success(res, result);
        } catch (error) {
            next(error);
        }
    }

    static async convertToJobCard(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await ServiceService.convertToJobCard(business._id.toString(), req.params.appointmentId);
            APIResponse.success(res, result, 'Converted to Job Card', 201);
        } catch (error) {
            next(error);
        }
    }

    static async updateJobCard(req: any, res: Response, next: NextFunction): Promise<void> {
        try {
            const business = await BusinessService.getBusiness(req.user!.id);
            const { stage } = req.body;
            const result = await ServiceService.updateJobCardStage(business._id.toString(), req.params.id, stage);
            APIResponse.success(res, result, 'Job Card updated');
        } catch (error) {
            next(error);
        }
    }
}
