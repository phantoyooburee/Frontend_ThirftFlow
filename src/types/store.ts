export interface BranchResponse {
  id: number;
  branchName: string;
  locationDetails?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface BranchDto {
  branchName: string;
  locationDetails?: string;
}

export interface StoreProfileResponse {
  id: number;
  storeName: string;
  address?: string;
  phone?: string;
  taxId?: string;
  imageUrl?: string;
  receiptFooter?: string;
}

export interface StoreProfileDto {
  storeName: string;
  address?: string;
  phone?: string;
  taxId?: string;
  imageUrl?: string;
  imageFile?: File | null;
  receiptFooter?: string;
}
