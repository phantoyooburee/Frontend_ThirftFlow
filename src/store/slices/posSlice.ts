import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ProductResponse } from '../../types/inventory';
import type { POSShiftResponse } from '../../types/pos';

export interface CartItem {
  product: ProductResponse;
  quantity: number;
}

interface POSState {
  cartItems: CartItem[];
  activeShift: POSShiftResponse | null;
  currentBranchId: number | null;
}

const initialState: POSState = {
  cartItems: [],
  activeShift: null,
  currentBranchId: null,
};

export const posSlice = createSlice({
  name: 'pos',
  initialState,
  reducers: {
    setActiveShift: (state, action: PayloadAction<POSShiftResponse | null>) => {
      state.activeShift = action.payload;
    },
    setCurrentBranchId: (state, action: PayloadAction<number | null>) => {
      state.currentBranchId = action.payload;
    },
    addToCart: (state, action: PayloadAction<ProductResponse>) => {
      const product = action.payload;
      const existingItem = state.cartItems.find(item => item.product.id === product.id);

      if (existingItem) {
        // If unique item, prevent increasing quantity past 1
        if (!product.isGenericSKU) {
          return; 
        }
        // If generic item, check stock limit
        if (existingItem.quantity < product.quantityInStock) {
          existingItem.quantity += 1;
        }
      } else {
        // Add new item if stock > 0
        if (product.quantityInStock > 0) {
          state.cartItems.push({ product, quantity: 1 });
        }
      }
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.cartItems = state.cartItems.filter(item => item.product.id !== action.payload);
    },
    updateQuantity: (state, action: PayloadAction<{ productId: number; quantity: number }>) => {
      const { productId, quantity } = action.payload;
      const item = state.cartItems.find(i => i.product.id === productId);
      
      if (item) {
        if (!item.product.isGenericSKU) {
          item.quantity = 1;
          return;
        }
        
        if (quantity > 0 && quantity <= item.product.quantityInStock) {
          item.quantity = quantity;
        } else if (quantity === 0) {
           item.quantity = 1;
        }
      }
    },
    incrementQuantity: (state, action: PayloadAction<number>) => {
      const item = state.cartItems.find(i => i.product.id === action.payload);
      if (item && item.product.isGenericSKU && item.quantity < item.product.quantityInStock) {
        item.quantity += 1;
      }
    },
    decrementQuantity: (state, action: PayloadAction<number>) => {
      const item = state.cartItems.find(i => i.product.id === action.payload);
      if (item && item.product.isGenericSKU && item.quantity > 1) {
        item.quantity -= 1;
      }
    },
    clearCart: (state) => {
      state.cartItems = [];
    },
  },
});

export const { 
  setActiveShift, 
  setCurrentBranchId, 
  addToCart, 
  removeFromCart, 
  updateQuantity, 
  incrementQuantity, 
  decrementQuantity, 
  clearCart 
} = posSlice.actions;

export default posSlice.reducer;
