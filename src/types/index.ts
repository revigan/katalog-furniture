export type UserRole = 'admin';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created?: string;
  updated?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  imageFileName?: string;
  created?: string;
  updated?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  categoryName?: string;
  categorySlug?: string;
  price: number;
  description: string;
  material: string;
  dimensions: string;
  color: string;
  main_image: string;
  mainImageFileName?: string;
  gallery: string[];
  galleryFileNames?: string[];
  is_active: boolean;
  is_featured?: boolean;
  created: string;
  updated?: string;
}

export interface WebsiteSettings {
  id: string;
  site_name: string;
  logo: string;
  logoFileName?: string;
  description: string;
  whatsapp: string;
  email: string;
  address: string;
  instagram: string;
}

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc';

export interface ProductFilterParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
  onlyActive?: boolean;
  page?: number;
  perPage?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

export interface ProductFormInput {
  name: string;
  slug: string;
  category: string;
  price: number;
  description: string;
  material: string;
  dimensions: string;
  color: string;
  main_image: string;
  mainImageFile?: File | null;
  removeMainImage?: boolean;
  gallery: string[];
  newGalleryFiles?: File[];
  removedGalleryFileNames?: string[];
  is_active: boolean;
  is_featured?: boolean;
}

export interface CategoryFormInput {
  name: string;
  slug: string;
  description: string;
  image: string;
  imageFile?: File | null;
  removeImage?: boolean;
}

export interface WebsiteSettingsInput extends Partial<WebsiteSettings> {
  logoFile?: File | null;
  removeLogo?: boolean;
}
