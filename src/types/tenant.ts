interface ICompany {
    name: string;
}

interface ITenant {
    id: number;
    name: string;
    sku: string;
    createdAt: Date;
    updatedAt: Date;
}

interface ITenantContext {
    id: number;
    sku: string;
}

export type { ICompany, ITenant, ITenantContext };
