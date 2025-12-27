
export type ProductForm = 'Raw' | 'Powder';
export type QuantityOption = '250g' | '500g' | '1kg' | '5kg' | '10kg';

export interface Product {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  basePrice: number; // Price for 250g Raw
  image: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  form: ProductForm;
  quantity: QuantityOption;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'quoted' | 'completed';
  timestamp: number;
  quotationFile?: string;
}

export interface WeightMultiplier {
  [key: string]: number;
}

export const WEIGHT_MULTIPLIERS: WeightMultiplier = {
  '250g': 1,
  '500g': 1.85,
  '1kg': 3.4,
  '5kg': 15.5,
  '10kg': 28.0,
};

export const FORM_MULTIPLIER = 1.2; // Powder is 20% more expensive
