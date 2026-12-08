import { extractPbError, pb } from '@/lib/pocketbase';
import type { AdminUser } from '@/types';
import type { RecordModel } from 'pocketbase';

function mapRecordToAdminUser(record: RecordModel | null): AdminUser | null {
  if (!record || record.role !== 'admin') return null;
  return {
    id: record.id,
    email: String(record.email || ''),
    name: String(record.name || 'Administrator'),
    role: 'admin',
    created: record.created,
    updated: record.updated,
  };
}

export const authService = {
  getCurrentUser(): AdminUser | null {
    if (!pb.authStore.isValid) return null;
    return mapRecordToAdminUser(pb.authStore.record);
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },

  subscribe(callback: (user: AdminUser | null) => void): () => void {
    return pb.authStore.onChange(() => {
      callback(this.getCurrentUser());
    });
  },

  async login(email: string, password: string): Promise<AdminUser> {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      throw new Error('Email dan kata sandi wajib diisi.');
    }

    try {
      const authData = await pb
        .collection('users')
        .authWithPassword(trimmedEmail, password);

      const adminUser = mapRecordToAdminUser(authData.record);
      if (!adminUser) {
        pb.authStore.clear();
        throw new Error('Akun ini tidak memiliki hak akses administrator.');
      }
      return adminUser;
    } catch (error) {
      throw new Error(
        extractPbError(error, 'Email atau kata sandi tidak sesuai.'),
      );
    }
  },

  logout(): void {
    pb.authStore.clear();
  },
};
