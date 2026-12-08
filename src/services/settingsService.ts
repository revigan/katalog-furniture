import { INITIAL_SETTINGS } from '@/data/mockData';
import { extractPbError, pb, resolveMediaUrl } from '@/lib/pocketbase';
import type { WebsiteSettings, WebsiteSettingsInput } from '@/types';
import type { RecordModel } from 'pocketbase';

function mapSettings(record: RecordModel): WebsiteSettings {
  const logoFileName = typeof record.logo === 'string' ? record.logo : '';
  return {
    id: record.id,
    site_name: String(record.site_name || INITIAL_SETTINGS.site_name),
    logo: resolveMediaUrl(record, logoFileName),
    logoFileName,
    description: String(record.description || ''),
    whatsapp: String(record.whatsapp || ''),
    email: String(record.email || ''),
    address: String(record.address || ''),
    instagram: String(record.instagram || ''),
  };
}

function buildSettingsFormData(input: WebsiteSettingsInput): FormData {
  const fd = new FormData();
  if (input.site_name !== undefined) fd.append('site_name', input.site_name.trim());
  if (input.description !== undefined) fd.append('description', input.description.trim());
  if (input.whatsapp !== undefined) fd.append('whatsapp', input.whatsapp.trim());
  if (input.email !== undefined) fd.append('email', input.email.trim());
  if (input.address !== undefined) fd.append('address', input.address.trim());
  if (input.instagram !== undefined) fd.append('instagram', input.instagram.trim());

  if (input.logoFile) {
    fd.append('logo', input.logoFile);
  } else if (input.removeLogo) {
    fd.append('logo', '');
  }
  return fd;
}

export const settingsService = {
  async get(): Promise<WebsiteSettings> {
    try {
      const res = await pb.collection('settings').getList(1, 1);
      if (res.items.length === 0) {
        return { ...INITIAL_SETTINGS, id: '' };
      }
      return mapSettings(res.items[0]);
    } catch {
      return { ...INITIAL_SETTINGS, id: '' };
    }
  },

  async update(input: WebsiteSettingsInput): Promise<WebsiteSettings> {
    try {
      const fd = buildSettingsFormData(input);
      const existingList = await pb.collection('settings').getList(1, 1);

      if (existingList.items.length > 0) {
        const updated = await pb
          .collection('settings')
          .update(existingList.items[0].id, fd);
        return mapSettings(updated);
      }

      const created = await pb.collection('settings').create(fd);
      return mapSettings(created);
    } catch (error) {
      throw new Error(extractPbError(error, 'Gagal menyimpan pengaturan website.'));
    }
  },
};
