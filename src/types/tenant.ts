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

export { type ICompany, type ITenant };
