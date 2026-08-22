import React from 'react';
import type { CashEntryResponse, PaymentMethod } from '../types/cashRegister';
import { formatDate, formatCurrency } from '../helpers/formatters';
import {
  Banknote,
  CreditCard,
  QrCode,
  FileText,
  HelpCircle,
  Trash2,
} from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

interface CashRegisterTableProps {
  entries: CashEntryResponse[];
  isLoading: boolean;
  onDelete: (id: string, clientName: string) => void;
}

const getPaymentMethodBadge = (method: PaymentMethod) => {
  switch (method) {
    case 'CASH':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Banknote size={14} />
          Dinheiro
        </span>
      );
    case 'CREDIT_CARD':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
          <CreditCard size={14} />
          Cartão Crédito
        </span>
      );
    case 'DEBIT_CARD':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
          <CreditCard size={14} />
          Cartão Débito
        </span>
      );
    case 'PIX':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
          <QrCode size={14} />
          PIX
        </span>
      );
    case 'PROMISSORY':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
          <FileText size={14} />
          Promissória
        </span>
      );
    case 'BANK_SLIP':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
          <FileText size={14} />
          Boleto
        </span>
      );
    case 'OTHER':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200">
          <HelpCircle size={14} />
          Outro
        </span>
      );
  }
};

const CashRegisterTable: React.FC<CashRegisterTableProps> = ({
  entries,
  isLoading,
  onDelete,
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-12 bg-white rounded-lg border border-gray-200">
        <LoadingSpinner />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="text-center p-12 bg-white rounded-lg border border-gray-200 text-gray-500">
        Nenhum recebimento registrado para o período ou filtro selecionado.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Forma de Pagamento</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parcelas</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor (R$)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Observação</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="hover:bg-blue-50/40 transition-colors duration-150"
              >
                <td className="px-6 py-3 whitespace-nowrap">
                  {formatDate(entry.entryDate)}
                </td>
                <td className="px-6 py-3">
                  {entry.clientName}
                </td>
                <td className="px-6 py-3 whitespace-nowrap">
                  {getPaymentMethodBadge(entry.paymentMethod)}
                </td>
                <td className="px-6 py-3 text-center ">
                  {entry.installments > 1 ? `${entry.installments}x` : 'À vista'}
                </td>
                <td className="px-6 py-3 text-right  whitespace-nowrap">
                  {formatCurrency(entry.amount, true)}
                </td>
                <td className="px-6 py-3 max-w-xs truncate">
                  {entry.description || '-'}
                </td>
                <td className="px-6 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id, entry.clientName)}
                    title="Excluir recebimento"
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CashRegisterTable;
