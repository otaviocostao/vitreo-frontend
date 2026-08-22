export type PaymentMethod =
  | 'CASH'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'PIX'
  | 'PROMISSORY'
  | 'BANK_SLIP'
  | 'OTHER';

export interface CashEntryPayload {
  clientName: string;
  customerId?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  installments: number;
  entryDate: string; // ISO date string YYYY-MM-DD
  description?: string;
}

export interface CashEntryResponse extends CashEntryPayload {
  id: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CashEntryFilters {
  startDate?: string;
  endDate?: string;
  search?: string;
  paymentMethod?: PaymentMethod | 'ALL';
}
