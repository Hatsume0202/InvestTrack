import type { Account, Holding } from '../types/index';
import { sampleAccounts } from './sampleData';

const STORAGE_KEY = 'investtrack_accounts';
const INITIALIZED_KEY = 'investtrack_initialized';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function getAccounts(): Account[] {
  const initialized = localStorage.getItem(INITIALIZED_KEY);
  if (!initialized) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleAccounts));
    localStorage.setItem(INITIALIZED_KEY, 'true');
    return sampleAccounts;
  }

  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data) as Account[];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: Account[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export function addAccount(name: string, type: string): Account[] {
  const accounts = getAccounts();
  const newAccount: Account = {
    id: generateId(),
    name,
    type,
    holdings: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  accounts.push(newAccount);
  saveAccounts(accounts);
  return accounts;
}

export function updateAccount(accountId: string, updates: Partial<Pick<Account, 'name' | 'type'>>): Account[] {
  const accounts = getAccounts();
  const index = accounts.findIndex((a) => a.id === accountId);
  if (index === -1) return accounts;
  accounts[index] = {
    ...accounts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveAccounts(accounts);
  return accounts;
}

export function deleteAccount(accountId: string): Account[] {
  const accounts = getAccounts().filter((a) => a.id !== accountId);
  saveAccounts(accounts);
  return accounts;
}

export function addHolding(accountId: string, holding: Omit<Holding, 'id' | 'updatedAt'>): Account[] {
  const accounts = getAccounts();
  const account = accounts.find((a) => a.id === accountId);
  if (!account) return accounts;

  const newHolding: Holding = {
    ...holding,
    id: generateId(),
    updatedAt: new Date().toISOString(),
  };
  account.holdings.push(newHolding);
  account.updatedAt = new Date().toISOString();
  saveAccounts(accounts);
  return accounts;
}

export function updateHolding(
  accountId: string,
  holdingId: string,
  updates: Partial<Omit<Holding, 'id' | 'updatedAt'>>,
): Account[] {
  const accounts = getAccounts();
  const account = accounts.find((a) => a.id === accountId);
  if (!account) return accounts;

  const holdingIndex = account.holdings.findIndex((h) => h.id === holdingId);
  if (holdingIndex === -1) return accounts;

  account.holdings[holdingIndex] = {
    ...account.holdings[holdingIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  account.updatedAt = new Date().toISOString();
  saveAccounts(accounts);
  return accounts;
}

export function deleteHolding(accountId: string, holdingId: string): Account[] {
  const accounts = getAccounts();
  const account = accounts.find((a) => a.id === accountId);
  if (!account) return accounts;

  account.holdings = account.holdings.filter((h) => h.id !== holdingId);
  account.updatedAt = new Date().toISOString();
  saveAccounts(accounts);
  return accounts;
}

export function resetToSampleData(): Account[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleAccounts));
  return sampleAccounts;
}
