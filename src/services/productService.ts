import { extractPbError, pb, resolveMediaUrl } from '@/lib/pocketbase';
import { slugify } from '@/lib/utils';
import type {
  PaginatedResult,
  Product,
  ProductFilterParams,
  ProductFormInput,
} from '@/types';
import type { RecordModel } from 'pocketbase';

function mapProduct(record: RecordModel): Product {
  const expandedCategory = record.expand?.category as RecordModel | undefined;
  const mainImageFileName =
    typeof record.main_image === 'string' ? record.main_image : '';
  const galleryFileNames = Array.isArray(record.gallery)
    ? record.gallery.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    id: record.id,
    name: String(record.name || ''),
    slug: String(record.slug || ''),
    category: String(record.category || ''),
    categoryName: expandedCategory?.name ? String(expandedCategory.name) : '',
    categorySlug: expandedCategory?.slug ? String(expandedCategory.slug) : '',
    price: Number(record.price || 0),
    description: String(record.description || ''),
    material: String(record.material || ''),
    dimensions: String(record.dimensions || ''),
    color: String(record.color || ''),
    main_image: resolveMediaUrl(record, mainImageFileName),
    mainImageFileName,
    gallery: galleryFileNames.map((fn) => resolveMediaUrl(record, fn)),
    galleryFileNames,
    is_active: Boolean(record.is_active),
    is_featured: Boolean(record.is_featured),
    created: record.created,
    updated: record.updated,
  };
}

function buildProductFormData(input: Partial<ProductFormInput>): FormData {
  const fd = new FormData();

  if (input.name !== undefined) {
    fd.append('name', input.name.trim());
  }
  if (input.slug !== undefined || input.name !== undefined) {
    const computedSlug = (input.slug || '').trim() || slugify(input.name || '');
    if (computedSlug) fd.append('slug', computedSlug);
  }
  if (input.category !== undefined) {
    fd.append('category', input.category);
  }
  if (input.price !== undefined) {
    fd.append('price', String(Number(input.price) || 0));
  }
  if (input.description !== undefined) {
    fd.append('description', input.description.trim());
  }
  if (input.material !== undefined) {
    fd.append('material', input.material.trim());
  }
  if (input.dimensions !== undefined) {
    fd.append('dimensions', input.dimensions.trim());
  }
  if (input.color !== undefined) {
    fd.append('color', input.color.trim());
  }
  if (input.is_active !== undefined) {
    fd.append('is_active', String(Boolean(input.is_active)));
  }
  if (input.is_featured !== undefined) {
    fd.append('is_featured', String(Boolean(input.is_featured)));
  }

  if (input.mainImageFile) {
    fd.append('main_image', input.mainImageFile);
  } else if (input.removeMainImage) {
    fd.append('main_image', '');
  }

  if (input.removedGalleryFileNames?.length) {
    for (const fileName of input.removedGalleryFileNames) {
      fd.append('gallery-', fileName);
    }
  }

  if (input.newGalleryFiles?.length) {
    for (const file of input.newGalleryFiles) {
      fd.append('gallery', file);
    }
  }

  return fd;
}

export const productService = {
  async getList(params: ProductFilterParams = {}): Promise<PaginatedResult<Product>> {
    const {
      search = '',
      category = '',
      minPrice,
      maxPrice,
      sort = 'newest',
      onlyActive = true,
      page = 1,
      perPage = 9,
    } = params;

    const filterClauses: string[] = [];

    if (onlyActive) {
      filterClauses.push('is_active = true');
    }

    if (search.trim()) {
      const q = search.trim();
      filterClauses.push(
        pb.filter('(name ~ {:q} || material ~ {:q})', { q }),
      );
    }

    if (category && category !== 'all') {
      filterClauses.push(
        pb.filter('(category = {:cat} || category.slug = {:cat})', {
          cat: category,
        }),
      );
    }

    if (typeof minPrice === 'number' && !Number.isNaN(minPrice)) {
      filterClauses.push(pb.filter('price >= {:min}', { min: minPrice }));
    }

    if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice)) {
      filterClauses.push(pb.filter('price <= {:max}', { max: maxPrice }));
    }

    const sortExpr =
      sort === 'price_asc'
        ? 'price'
        : sort === 'price_desc'
          ? '-price'
          : '-created';

    try {
      const result = await pb.collection('products').getList(page, perPage, {
        filter: filterClauses.join(' && '),
        sort: sortExpr,
        expand: 'category',
      });

      return {
        items: result.items.map(mapProduct),
        page: result.page,
        perPage: result.perPage,
        totalItems: result.totalItems,
        totalPages: Math.max(1, result.totalPages),
      };
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memuat daftar produk.'));
    }
  },

  async getAllAdmin(): Promise<Product[]> {
    try {
      const records = await pb.collection('products').getFullList({
        sort: '-created',
        expand: 'category',
      });
      return records.map(mapProduct);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memuat data produk.'));
    }
  },

  async getFeatured(limit = 4): Promise<Product[]> {
    try {
      const res = await pb.collection('products').getList(1, limit, {
        filter: 'is_active = true && is_featured = true',
        sort: '-created',
        expand: 'category',
      });
      return res.items.map(mapProduct);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memuat produk unggulan.'));
    }
  },

  async getLatest(limit = 4): Promise<Product[]> {
    try {
      const res = await pb.collection('products').getList(1, limit, {
        filter: 'is_active = true',
        sort: '-created',
        expand: 'category',
      });
      return res.items.map(mapProduct);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memuat produk terbaru.'));
    }
  },

  async getByIdOrSlug(idOrSlug: string): Promise<Product | null> {
    try {
      const record = await pb
        .collection('products')
        .getFirstListItem(
          pb.filter('id = {:val} || slug = {:val}', { val: idOrSlug }),
          { expand: 'category' },
        );
      return mapProduct(record);
    } catch {
      return null;
    }
  },

  async getRelated(product: Product, limit = 4): Promise<Product[]> {
    try {
      const res = await pb.collection('products').getList(1, limit, {
        filter: pb.filter(
          'is_active = true && id != {:id} && category = {:cat}',
          { id: product.id, cat: product.category },
        ),
        sort: '-created',
        expand: 'category',
      });
      return res.items.map(mapProduct);
    } catch {
      return [];
    }
  },

  async create(input: ProductFormInput): Promise<Product> {
    try {
      const fd = buildProductFormData(input);
      const created = await pb.collection('products').create(fd, {
        expand: 'category',
      });
      return mapProduct(created);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal menambahkan produk.'));
    }
  },

  async update(id: string, input: Partial<ProductFormInput>): Promise<Product> {
    try {
      const fd = buildProductFormData(input);
      const updated = await pb.collection('products').update(id, fd, {
        expand: 'category',
      });
      return mapProduct(updated);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memperbarui produk.'));
    }
  },

  async toggleActive(id: string, isActive: boolean): Promise<Product> {
    try {
      const updated = await pb.collection('products').update(
        id,
        { is_active: isActive },
        { expand: 'category' },
      );
      return mapProduct(updated);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal mengubah status produk.'));
    }
  },

  async remove(id: string): Promise<void> {
    try {
      await pb.collection('products').delete(id);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal menghapus produk.'));
    }
  },
};
