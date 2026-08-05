export interface CategoryCreateRequest {
    name: string;
    prefix: string;
}

export interface CategoryUpdateRequest {
    name: string;
    prefix: string;
}

export interface CategoryResponse {
    id: number;
    name: string;
    prefix: string;
    isActive: boolean;
}

export interface SupplierCreateRequest {
    name: string;
    contactInfo?: string;
}

export interface SupplierUpdateRequest {
    name: string;
    contactInfo?: string;
}

export interface SupplierResponse {
    id: number;
    name: string;
    contactInfo?: string;
    isActive: boolean;
}

export interface ProductLotCreateRequest {
    supplierId?: number;
    lotName: string;
    colorTag?: string;
    totalLotCost: number;
    receivedQuantity: number;
}

export interface ProductLotUpdateRequest {
    supplierId?: number;
    lotName: string;
    colorTag?: string;
    totalLotCost: number;
    receivedQuantity: number;
}

export interface ProductLotResponse extends ProductLotCreateRequest {
    id: number;
    isActive: boolean;
    receivedDate?: string;
    costPerUnit: number;
}

export interface ProductCreateRequest {
    categoryId: number;
    productLotId: number;
    name: string;
    width?: number;
    length?: number;
    neckTag?: string;
    detail?: string;
    sku?: string;
    sellingPrice: number;
    initialQuantity: number;
    isGenericSKU: boolean;
    imageFile?: File | null;
}

export interface ProductUpdateRequest {
    categoryId: number;
    productLotId: number;
    name: string;
    width?: number;
    length?: number;
    neckTag?: string;
    detail?: string;
    sellingPrice: number;
    isGenericSKU: boolean;
    imageFile?: File | null;
}

export interface ProductResponse {
    id: number;
    name: string;
    width?: number;
    length?: number;
    neckTag?: string;
    detail?: string;
    sku: string;
    sellingPrice: number;
    costPrice?: number;
    quantityInStock: number;
    imageUrl?: string;
    productLotId: number;
    productLotName: string;
    categoryId: number;
    categoryName: string;
    colorTag?: string;
    isGenericSKU: boolean;
    isActive: boolean;
}

export interface PagedProductResponse {
    items: ProductResponse[];
    totalItems: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface StockAdjustRequest {
    productId: number;
    quantity: number;
    actionType: string;
    note?: string;
}
