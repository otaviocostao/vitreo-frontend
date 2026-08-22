import api from './api';
import type {
  CashEntryFilters,
  CashEntryPayload,
  CashEntryResponse,
} from '../types/cashRegister';

const LOCAL_STORAGE_KEY = 'vitreo_cash_entries';

const getLocalEntries = (): CashEntryResponse[] => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erro ao ler caixa do localStorage:', error);
    return [];
  }
};

const saveLocalEntries = (entries: CashEntryResponse[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error('Erro ao salvar caixa no localStorage:', error);
  }
};

export const getCashEntries = async (
  filters: CashEntryFilters = {}
): Promise<CashEntryResponse[]> => {
  try {
    const params: Record<string, string> = {};
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.search) params.search = filters.search;
    if (filters.paymentMethod && filters.paymentMethod !== 'ALL') {
      params.paymentMethod = filters.paymentMethod;
    }

    const response = await api.get<CashEntryResponse[]>('/cash-entries', { params });
    let data = response.data;
    if (Array.isArray(data)) {
      saveLocalEntries(data);
      if (filters.paymentMethod && filters.paymentMethod !== 'ALL') {
        data = data.filter((item) => item.paymentMethod === filters.paymentMethod);
      }
      return data;
    }
    return getLocalEntries();
  } catch (error) {
    console.warn('Backend /cash-entries indisponível, usando armazenamento local fallback:', error);
    let local = getLocalEntries();

    if (filters.startDate) {
      local = local.filter((item) => item.entryDate >= filters.startDate!);
    }
    if (filters.endDate) {
      local = local.filter((item) => item.entryDate <= filters.endDate!);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      local = local.filter(
        (item) =>
          item.clientName.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q))
      );
    }
    if (filters.paymentMethod && filters.paymentMethod !== 'ALL') {
      local = local.filter((item) => item.paymentMethod === filters.paymentMethod);
    }
    return local;
  }
};

export const createCashEntry = async (
  payload: CashEntryPayload
): Promise<CashEntryResponse> => {
  try {
    const response = await api.post<CashEntryResponse>('/cash-entries', payload);
    return response.data;
  } catch (error) {
    console.warn('Falha na requisição API /cash-entries, salvando localmente fallback:', error);
    const newEntry: CashEntryResponse = {
      id: crypto.randomUUID(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const current = getLocalEntries();
    const updated = [newEntry, ...current];
    saveLocalEntries(updated);
    return newEntry;
  }
};

export const deleteCashEntry = async (id: string): Promise<void> => {
  try {
    await api.delete(`/cash-entries/${id}`);
  } catch (error) {
    console.warn('Falha ao deletar via API, deletando localmente:', error);
    const current = getLocalEntries();
    const updated = current.filter((item) => item.id !== id);
    saveLocalEntries(updated);
  }
};
