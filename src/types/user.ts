export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  isDemoAccount: true;
}

export interface SavedAddress {
  id: string;
  fullName: string;
  phone: string;
  secondaryPhone?: string;
  pincode: string;
  doorNo: string;
  street: string;
  landmark?: string;
  city: string;
  district: string;
  state: string;
  country: 'India';
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  status: 'Active' | 'Delivered' | 'Cancelled';
  total: number;
  itemsCount: number;
  isDemoOrder: true;
}

export interface SavedTryOnSnapshot {
  id: string;
  productId: string;
  productName: string;
  mode: 'upload' | 'camera';
  previewDataUrl: string;
  createdAt: string;
}
