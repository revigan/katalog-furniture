import { extractPbError, pb, resolveMediaUrl } from '@/lib/pocketbase';
import { slugify } from '@/lib/utils';
import type { Category, CategoryFormInput } from '@/types';
import type { RecordModel } from 'pocketbase';

function mapCategory(record: RecordModel): Category {
  const fileName = typeof record.image === 'string' ? record.image : '';
  return {
    id: record.id,
    name: String(record.name || ''),
    slug: String(record.slug || ''),
    description: String(record.description || ''),
    image: resolveMediaUrl(record, fileName),
    imageFileName: fileName,
    created: record.created,
    updated: record.updated,
  };
}

function buildCategoryFormData(input: Partial<CategoryFormInput>): FormData {
  const fd = new FormData();
  if (input.name !== undefined) {
    fd.append('name', input.name.trim());
  }
  if (input.slug !== undefined || input.name !== undefined) {
    const computedSlug = (input.slug || '').trim() || slugify(input.name || '');
    if (computedSlug) fd.append('slug', computedSlug);
  }
  if (input.description !== undefined) {
    fd.append('description', input.description.trim());
  }
  if (input.imageFile) {
    fd.append('image', input.imageFile);
  } else if (input.removeImage) {
    fd.append('image', '');
  }
  return fd;
}

export const categoryService = {
  async getAll(): Promise<Category[]> {
    try {
      const records = await pb.collection('categories').getFullList({
        sort: 'created',
      });
      return records.map(mapCategory);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memuat daftar kategori.'));
    }
  },

  async getBySlug(slug: string): Promise<Category | null> {
    try {
      const record = await pb
        .collection('categories')
        .getFirstListItem(pb.filter('slug = {:val} || id = {:val}', { val: slug }));
      return mapCategory(record);
    } catch {
      return null;
    }
  },

  async create(input: CategoryFormInput): Promise<Category> {
    try {
      const fd = buildCategoryFormData(input);
      const record = await pb.collection('categories').create(fd);
      return mapCategory(record);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal menambahkan kategori.'));
    }
  },

  async update(id: string, input: Partial<CategoryFormInput>): Promise<Category> {
    try {
      const fd = buildCategoryFormData(input);
      const record = await pb.collection('categories').update(id, fd);
      return mapCategory(record);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal memperbarui kategori.'));
    }
  },

  async remove(id: string): Promise<void> {
    try {
      const linked = await pb.collection('products').getList(1, 1, {
        filter: pb.filter('category = {:id}', { id }),
      });
      if (linked.totalItems > 0) {
        throw new Error(
          'Kategori ini masih digunakan oleh produk. Pindahkan atau hapus produk terkait terlebih dahulu.',
        );
      }
      await pb.collection('categories').delete(id);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal menghapus kategori.'));
    }
  },
};
