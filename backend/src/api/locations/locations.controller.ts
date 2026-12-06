import { Request, Response } from "express";
import { BaseController } from "../../utils/BaseController";
import * as locationsService from "./locations.service"

class LocationController extends BaseController {
    public getGroupLocations = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
        const user = res.locals.user!;

        const groupUuid = req.params.groupUuid as string;

        const locations = await locationsService.getGroupLocations(user.uuid, groupUuid);

        res.status(200).json({
            status: 'success',
            message: 'Group locations retrieved successfully!',
            data: locations,
        });
    });

    public toggleLocationSharing = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
        const user = res.locals.user!;

        const groupUuid = req.params.groupUuid as string;

        const { share_location, location_shared_until } = req.body;

        const updatedSharing = await locationsService.toggleLocationSharing(user.uuid, groupUuid, share_location, location_shared_until);

        res.status(200).json({
            status: 'success',
            message: 'Location sharing updated successfully!',
            data: updatedSharing,
        });
    });

    public getGlobalSharingStatus = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
        const user = res.locals.user!;

        const sharingStatus = await locationsService.getGlobalSharingStatus(user.uuid);

        res.status(200).json({
            status: 'success',
            message: 'Global location sharing status retrieved successfully!',
            data: sharingStatus,
        });
    });

    public disableAllLocationSharing = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
        const user = res.locals.user!;

        const updatedStatus = await locationsService.disableAllLocationSharing(user.uuid);

        res.status(200).json({
            status: 'success',
            message: 'Location sharing disabled for all groups successfully!',
            data: updatedStatus,
        });
    });
}

export default new LocationController();