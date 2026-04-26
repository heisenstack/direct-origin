//   { id: 1, name: "Huile d'Argan Pure Bio", category: 'ARGAN', cooperative: { name: 'Coop. Tifaout', verified: true, region: 'Souss-Massa' }, pricePerUnit: 89, unit: 'L', stockQty: 142 },

export interface Cooperative {
    name: string;
    verified: boolean;
    region?: string;
}

export interface Product {
    id: number;
    name: string;
    category: 'ARGAN' | 'SAFRAN' | 'OLIVE' | 'MIEL' | 'ARTISANAT' | string;
    cooperative: Cooperative;
    pricePerUnit: number;
    unit: string;
    stockQty: number;
}
