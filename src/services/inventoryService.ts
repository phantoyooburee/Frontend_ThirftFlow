import api from './api';
import type {
  CategoryCreateRequest, CategoryUpdateRequest, CategoryResponse,
  SupplierCreateRequest, SupplierUpdateRequest, SupplierResponse,
  ProductLotCreateRequest, ProductLotUpdateRequest, ProductLotResponse,
  ProductCreateRequest, ProductUpdateRequest, ProductResponse,
  PagedProductResponse, StockAdjustRequest
} from '../types/inventory';

export interface ApiResponse<T> {
  result: {
    isSuccess: boolean;
    status: string;
    message?: string;
  };
  data: T;
}

const INVENTORY_API = '/inventory';

export const inventoryService = {
  // --- Categories ---
  getCategories: async (isActive?: boolean) => {
    const params = isActive !== undefined ? { isActive } : {};
    const response = await api.get<ApiResponse<CategoryResponse[]>>(`${INVENTORY_API}/categories`, { params });
    return response.data;
  },
  createCategory: async (data: CategoryCreateRequest) => {
    const response = await api.post<ApiResponse<CategoryResponse>>(`${INVENTORY_API}/categories`, data);
    return response.data;
  },
  updateCategory: async (id: number, data: CategoryUpdateRequest, pin: string) => {
    const response = await api.put<ApiResponse<CategoryResponse>>(`${INVENTORY_API}/categories/${id}`, data, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },
  toggleCategoryActive: async (id: number, pin: string) => {
    const response = await api.patch<ApiResponse<string>>(`${INVENTORY_API}/categories/${id}/toggle-active`, {}, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },

  // --- Suppliers ---
  getSuppliers: async () => {
    const response = await api.get<ApiResponse<SupplierResponse[]>>(`${INVENTORY_API}/suppliers`);
    return response.data;
  },
  createSupplier: async (data: SupplierCreateRequest) => {
    const response = await api.post<ApiResponse<SupplierResponse>>(`${INVENTORY_API}/suppliers`, data);
    return response.data;
  },
  updateSupplier: async (id: number, data: SupplierUpdateRequest, pin: string) => {
    const response = await api.put<ApiResponse<SupplierResponse>>(`${INVENTORY_API}/suppliers/${id}`, data, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },
  toggleSupplierActive: async (id: number, pin: string) => {
    const response = await api.patch<ApiResponse<string>>(`${INVENTORY_API}/suppliers/${id}/toggle-active`, {}, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },

  // --- Product Lots ---
  getProductLots: async (isActive?: boolean) => {
    const params = isActive !== undefined ? { isActive } : {};
    const response = await api.get<ApiResponse<ProductLotResponse[]>>(`${INVENTORY_API}/product-lots`, { params });
    return response.data;
  },
  createProductLot: async (data: ProductLotCreateRequest) => {
    const response = await api.post<ApiResponse<ProductLotResponse>>(`${INVENTORY_API}/product-lots`, data);
    return response.data;
  },
  updateProductLot: async (id: number, data: ProductLotUpdateRequest, pin: string) => {
    const response = await api.put<ApiResponse<ProductLotResponse>>(`${INVENTORY_API}/product-lots/${id}`, data, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },
  toggleProductLotActive: async (id: number, pin: string) => {
    const response = await api.patch<ApiResponse<string>>(`${INVENTORY_API}/product-lots/${id}/toggle-active`, {}, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },

  // --- Products ---
  getProducts: async (page = 1, pageSize = 20, search?: string, isGenericSKU?: boolean, isActive?: boolean) => {
    const params: any = { page, pageSize };
    if (search) params.search = search;
    if (isGenericSKU !== undefined) params.isGenericSKU = isGenericSKU;
    if (isActive !== undefined) params.isActive = isActive;
    const response = await api.get<ApiResponse<PagedProductResponse>>(`${INVENTORY_API}/products`, { params });
    return response.data;
  },
  getProductById: async (id: number) => {
    const response = await api.get<ApiResponse<ProductResponse>>(`${INVENTORY_API}/products/${id}`);
    return response.data;
  },
  createProduct: async (data: ProductCreateRequest) => {
    const formData = new FormData();
    formData.append('categoryId', data.categoryId.toString());
    formData.append('productLotId', data.productLotId.toString());
    formData.append('name', data.name);
    if (data.width !== undefined && data.width !== null) formData.append('width', data.width.toString());
    if (data.length !== undefined && data.length !== null) formData.append('length', data.length.toString());
    if (data.neckTag !== undefined && data.neckTag !== null) formData.append('neckTag', data.neckTag);
    if (data.detail !== undefined && data.detail !== null) formData.append('detail', data.detail);
    if (data.sku !== undefined && data.sku !== null) formData.append('sku', data.sku);
    formData.append('sellingPrice', data.sellingPrice.toString());
    formData.append('initialQuantity', data.initialQuantity.toString());
    formData.append('isGenericSKU', data.isGenericSKU.toString());
    if (data.imageFile) formData.append('imageFile', data.imageFile);

    const response = await api.post<ApiResponse<ProductResponse>>(`${INVENTORY_API}/products`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  updateProduct: async (id: number, data: ProductUpdateRequest, pin: string) => {
    const formData = new FormData();
    formData.append('categoryId', data.categoryId.toString());
    formData.append('productLotId', data.productLotId.toString());
    formData.append('name', data.name);
    if (data.width !== undefined && data.width !== null) formData.append('width', data.width.toString());
    if (data.length !== undefined && data.length !== null) formData.append('length', data.length.toString());
    if (data.neckTag !== undefined && data.neckTag !== null) formData.append('neckTag', data.neckTag);
    if (data.detail !== undefined && data.detail !== null) formData.append('detail', data.detail);
    formData.append('sellingPrice', data.sellingPrice.toString());
    formData.append('isGenericSKU', data.isGenericSKU.toString());
    if (data.imageFile) formData.append('imageFile', data.imageFile);

    const response = await api.put<ApiResponse<ProductResponse>>(`${INVENTORY_API}/products/${id}`, formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        'X-PIN': pin 
      }
    });
    return response.data;
  },
  toggleProductActive: async (id: number, pin: string) => {
    const response = await api.patch<ApiResponse<string>>(`${INVENTORY_API}/products/${id}/toggle-active`, {}, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  },
  adjustStock: async (data: StockAdjustRequest, pin: string) => {
    const response = await api.post<ApiResponse<string>>(`${INVENTORY_API}/adjust-stock`, data, {
      headers: { 'X-PIN': pin }
    });
    return response.data;
  }
};
