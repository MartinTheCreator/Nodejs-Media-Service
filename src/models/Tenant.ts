import { Schema, model } from 'mongoose';

const tenantSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    sku: {
        type: String,
        trim: true,
        requierd: true,
    },
});

export default model('Tenant', tenantSchema);
