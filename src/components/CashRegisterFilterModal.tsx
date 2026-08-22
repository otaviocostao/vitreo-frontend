import React from 'react';
import FilterModal from './ui/FilterModal';
import type { PaymentMethod } from '../types/cashRegister';

interface CashRegisterFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  startDate: string;
  endDate: string;
  paymentMethod: PaymentMethod | 'ALL';
  onApplyFilters: (filters: {
    startDate: string;
    endDate: string;
    paymentMethod: PaymentMethod | 'ALL';
  }) => void;
  onResetFilters?: () => void;
}

const CashRegisterFilterModal: React.FC<CashRegisterFilterModalProps> = ({
  isOpen,
  onClose,
  startDate,
  endDate,
  paymentMethod,
  onApplyFilters,
}) => {
  return (
    <FilterModal
      isOpen={isOpen}
      onClose={onClose}
      title="Filtros"
      showDateFilter
      startDate={startDate}
      endDate={endDate}
      selectFields={[
        {
          id: 'paymentMethod',
          label: 'Forma de Pagamento',
          value: paymentMethod,
          options: [
            { value: 'ALL', label: 'Todos os tipos' },
            { value: 'CASH', label: 'Dinheiro' },
            { value: 'CREDIT_CARD', label: 'Cartão de Crédito' },
            { value: 'DEBIT_CARD', label: 'Cartão de Débito' },
            { value: 'PIX', label: 'PIX' },
            { value: 'BANK_SLIP', label: 'Boleto Bancário' },
            { value: 'OTHER', label: 'Outro' },
          ],
        },
      ]}
      onApply={({ startDate: newStart, endDate: newEnd, selectValues }) => {
        onApplyFilters({
          startDate: newStart || '',
          endDate: newEnd || '',
          paymentMethod: (selectValues.paymentMethod as PaymentMethod) || 'ALL',
        });
      }}
    />
  );
};

export default CashRegisterFilterModal;
