"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamController = void 0;
const team_service_1 = require("./team.service");
const business_service_1 = require("./business.service");
class TeamController {
    static async inviteMember(req, res, next) {
        try {
            const { email, role } = req.body;
            const business = await business_service_1.BusinessService.getBusiness(req.user.id);
            const result = await team_service_1.TeamService.inviteMember(business._id.toString(), email, role);
            res.status(200).json({ success: true, data: result, message: 'Invitation sent' });
        }
        catch (error) {
            next(error);
        }
    }
    static async acceptInvitation(req, res, next) {
        try {
            const { token } = req.body;
            const result = await team_service_1.TeamService.acceptInvitation(token, req.user.id);
            res.status(200).json({ success: true, data: result, message: 'Invitation accepted. Role updated.' });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.TeamController = TeamController;
