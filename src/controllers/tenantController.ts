import type { Request, Response } from 'express';

import { tenantService } from '@/services';
import { createTenantSchema, updateTenantSchema } from '@/validations/tenant';
import Errors from '@/utils/errors';

const index = async (req: Request, res: Response): Promise<void> => {
    const tenantSku: string = req.tenant.sku;
    const tenant = await tenantService.getBySku(tenantSku);

    if (!tenant) {
        throw new Errors.NotFoundError('Tenant not found');
    }

    res.json({ tenant });
};

const createTenant = async (req: Request, res: Response): Promise<void> => {
    const { name } = createTenantSchema.parse(req.body);

    const tenant = await tenantService.createTenant({ name });
    res.status(201).json({ tenant });
};

const updateTenant = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const updates = updateTenantSchema.parse(req.body);

    const tenant = await tenantService.updateTenant(Number(id), updates);

    if (!tenant) {
        throw new Errors.NotFoundError('Tenant not found');
    }

    res.json({ tenant });
};

const deleteTenant = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const deletedTenant = await tenantService.deleteTenant(Number(id));

    if (!deletedTenant) {
        throw new Errors.NotFoundError('Tenant not found');
    }

    res.status(204).json();
};

const getAllTenants = async (req: Request, res: Response): Promise<void> => {
    const tenants = await tenantService.listTenants();
    res.json({ tenants });
};

export default {
    index,
    createTenant,
    updateTenant,
    deleteTenant,
    getAllTenants,
};
