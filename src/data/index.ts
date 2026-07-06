// The swappable data layer. Feature code talks to this interface only —
// never to a backend client directly. The MVP ships the local adapter
// (AsyncStorage, single device); a Supabase adapter implementing the same
// interface drops in behind it when the backend exists. Row-Level Security
// notes live where the contract demands them.

import { Dream, Invite, Space, User } from '../types';

export interface DataAdapter {
  loadAll(): Promise<PersistedState | null>;
  saveAll(state: PersistedState): Promise<void>;
}

export interface PersistedState {
  currentUser: User | null;
  partner: User | null;
  space: Space | null;
  dreams: Dream[]; // local-first queue included; RLS boundary in remote adapter
  invites: Invite[];
}

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'co-dreaming-v1';

export const localAdapter: DataAdapter = {
  async loadAll() {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as PersistedState;
    } catch {
      return null;
    }
  },
  async saveAll(state) {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  },
};
