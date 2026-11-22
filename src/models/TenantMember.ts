import { Schema, model } from 'mongoose';

export const ROLES: string[] = ['ADMIN', 'MANAGER', 'USER'];
export const STATUSES: string[] = ['ACTIVE', 'INVITED', 'SUSPENDED'];

const tenantMembersSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
        },
        role: {
            type: String,
            enum: ROLES,
            default: ROLES[2],
        },
        status: {
            type: String,
            enum: STATUSES,
            default: STATUSES[1],
        },
    },
    {
        timestamps: true,
    },
);

tenantMembersSchema.index(
    {
        userId: 1,
        tenantId: 1,
    },
    { unique: true },
);

export default model('TenantMember', tenantMembersSchema);
