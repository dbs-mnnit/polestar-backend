import { Request, Response, NextFunction } from 'express';
import { TeamService } from './team.service';
import { BusinessService } from './business.service';

export class TeamController {
    static async inviteMember(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, role } = req.body;
            const business = await BusinessService.getBusiness(req.user!.id);
            const result = await TeamService.inviteMember(business._id.toString(), email, role);
            res.status(200).json({ success: true, data: result, message: 'Invitation sent' });
        } catch (error) {
            next(error);
        }
    }

    static async acceptInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { token } = req.body;
            const result = await TeamService.acceptInvitation(token, req.user!.id);
            res.status(200).json({ success: true, data: result, message: 'Invitation accepted. Role updated.' });
        } catch (error) {
            next(error);
        }
    }
}
