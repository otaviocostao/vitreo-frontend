import { useState, useEffect, useCallback, useMemo } from 'react';
import HeaderTitlePage from '../components/HeaderTitlePage';
import InputField from '../components/ui/InputField';
import Button from '../components/ui/Button';
import Pagination from '../components/ui/Pagination';
import ErrorPopup from '../components/ErrorPopup';
import CashRegisterTable from '../components/CashRegisterTable';
import AddCashEntryModal from '../components/AddCashEntryModal';
import CashRegisterFilterModal from '../components/CashRegisterFilterModal';
import FilterChips from '../components/ui/FilterChips';
import type { FilterChipItem } from '../components/ui/FilterChips';
import PopupModal from '../components/ui/ModalPopup';
import {
  getCashEntries,
  deleteCashEntry,
} from '../services/cashRegisterService';
import type { CashEntryResponse, PaymentMethod } from '../types/cashRegister';
import { formatCurrency, formatDate } from '../helpers/formatters';
import { useDebounce } from '../hooks/useDebounce';
import {
  Plus,
  Calendar,
  Wallet,
  Banknote,
  CreditCard,
  QrCode,
  Filter,
  FilterX,
  X,
} from 'lucide-react';

const PAYMENT_METHOD_LABELS: Record<PaymentMethod | 'ALL', string> = {
  ALL: 'Todos os tipos',
  CASH: 'Dinheiro',
  CREDIT_CARD: 'Cartão de Crédito',
  DEBIT_CARD: 'Cartão de Débito',
  PIX: 'PIX',
  PROMISSORY: 'Promissória',
  BANK_SLIP: 'Boleto Bancário',
  OTHER: 'Outro',
};

const CashRegisterPage = () => {
  const getTodayDateString = () => new Date().toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(getTodayDateString());
  const [endDate, setEndDate] = useState(getTodayDateString());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  const [entries, setEntries] = useState<CashEntryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  const [entryNameToDelete, setEntryNameToDelete] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const fetchEntries = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getCashEntries({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        search: debouncedSearchTerm || undefined,
        paymentMethod: paymentMethod !== 'ALL' ? paymentMethod : undefined,
      });
      setEntries(data);
    } catch (err) {
      console.error(err);
      setError('Falha ao carregar registros do caixa.');
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, debouncedSearchTerm, paymentMethod]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const todayStr = getTodayDateString();
  const isTodayFiltered = startDate === todayStr && endDate === todayStr;
  const hasDateFilter = !!startDate || !!endDate;
  const isPaymentMethodFiltered = paymentMethod !== 'ALL';
  const hasAnyFilterActive = hasDateFilter || isPaymentMethodFiltered || !!searchTerm;

  const activeModalFilterCount = (hasDateFilter ? 1 : 0) + (isPaymentMethodFiltered ? 1 : 0);

  const handleClearAllFilters = () => {
    setStartDate('');
    setEndDate('');
    setPaymentMethod('ALL');
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handleOpenDeleteModal = (id: string, name: string) => {
    setEntryToDelete(id);
    setEntryNameToDelete(name);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setEntryToDelete(null);
    setEntryNameToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    try {
      await deleteCashEntry(entryToDelete);
      handleCloseDeleteModal();
      await fetchEntries();
    } catch (err) {
      console.error(err);
      setError('Falha ao excluir lançamento.');
      handleCloseDeleteModal();
    }
  };

  const metrics = useMemo(() => {
    let total = 0;
    let cash = 0;
    let card = 0;
    let pixAndPromissory = 0;

    entries.forEach((item) => {
      total += item.amount;
      if (item.paymentMethod === 'CASH') {
        cash += item.amount;
      } else if (
        item.paymentMethod === 'CREDIT_CARD' ||
        item.paymentMethod === 'DEBIT_CARD'
      ) {
        card += item.amount;
      } else if (
        item.paymentMethod === 'PIX' ||
        item.paymentMethod === 'PROMISSORY' ||
        item.paymentMethod === 'BANK_SLIP'
      ) {
        pixAndPromissory += item.amount;
      }
    });

    return { total, cash, card, pixAndPromissory };
  }, [entries]);

  const filterChips: FilterChipItem[] = useMemo(() => {
    const list: FilterChipItem[] = [];

    if (hasDateFilter) {
      if (isTodayFiltered) {
        list.push({
          id: 'date',
          label: `Hoje (${formatDate(todayStr)})`,
          icon: <Calendar size={12} />,
        });
      } else {
        list.push({
          id: 'date',
          label: `${startDate ? formatDate(startDate) : 'Início'} até ${endDate ? formatDate(endDate) : 'Fim'}`,
          icon: <Calendar size={12} />,
          onRemove: () => {
            setStartDate(todayStr);
            setEndDate(todayStr);
            setCurrentPage(1);
          },
        });
      }
    }

    if (isPaymentMethodFiltered) {
      list.push({
        id: 'paymentMethod',
        label: `Tipo: ${PAYMENT_METHOD_LABELS[paymentMethod]}`,
        onRemove: () => {
          setPaymentMethod('ALL');
          setCurrentPage(1);
        },
      });
    }

    return list;
  }, [hasDateFilter, isTodayFiltered, startDate, endDate, todayStr, isPaymentMethodFiltered, paymentMethod]);

  const totalPages = Math.ceil(entries.length / pageSize) || 1;

  const paginatedEntries = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return entries.slice(startIndex, startIndex + pageSize);
  }, [entries, currentPage, pageSize]);

  return (
    <div className="flex flex-col w-full box-border pb-10">
      <HeaderTitlePage page_name="Registro de Caixa" />

      <div className="w-full flex flex-1 flex-col px-6 box-border gap-6">

        <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="w-full sm:w-80">
                <InputField
                  id="search"
                  label="Buscar"
                  placeholder="Buscar por cliente ou observação..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <div className="self-end flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(true)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors flex items-center gap-2 cursor-pointer h-[38px] ${activeModalFilterCount > 0
                    ? 'bg-blue-50 border-blue-300 text-blue-700 hover:bg-blue-100'
                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <Filter size={15} className={activeModalFilterCount > 0 ? 'text-blue-600' : 'text-gray-500'} />
                  <span>Filtros</span>
                  {activeModalFilterCount > 0 && (
                    <span className="w-5 h-5 bg-blue-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                      {activeModalFilterCount}
                    </span>
                  )}
                </button>

                {hasAnyFilterActive && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    title="Limpar todos os filtros"
                    className="px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 border border-gray-200 rounded-md hover:bg-gray-200 transition-colors flex items-center gap-1.5 cursor-pointer h-[38px]"
                  >
                    <FilterX size={14} />
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 self-end lg:self-center">
              <Button
                variant="primary"
                onClick={() => setIsModalOpen(true)}
                className="whitespace-nowrap"
              >
                <Plus size={18} />
                <span>Novo Recebimento</span>
              </Button>
            </div>
          </div>

          <FilterChips chips={filterChips} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total no Período
              </p>
              <h3 className="text-xl font-bold text-gray-900 mt-1">
                {formatCurrency(metrics.total, true)}
              </h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Wallet size={24} />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Em Dinheiro
              </p>
              <h3 className="text-xl font-bold text-emerald-600 mt-1">
                {formatCurrency(metrics.cash, true)}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <Banknote size={24} />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Em Cartão (Crédito/Débito)
              </p>
              <h3 className="text-xl font-bold text-sky-600 mt-1">
                {formatCurrency(metrics.card, true)}
              </h3>
            </div>
            <div className="p-3 bg-sky-50 text-sky-600 rounded-lg">
              <CreditCard size={24} />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                PIX / Boleto / Outros
              </p>
              <h3 className="text-xl font-bold text-amber-600 mt-1">
                {formatCurrency(metrics.pixAndPromissory, true)}
              </h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <QrCode size={24} />
            </div>
          </div>
        </div>

        {/* Table & Pagination */}
        <div className="flex flex-col gap-4">
          <CashRegisterTable
            entries={paginatedEntries}
            isLoading={isLoading}
            onDelete={handleOpenDeleteModal}
          />

          <div className="flex justify-between items-center px-1">
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setCurrentPage(page)}
              />
            )}
          </div>
        </div>
      </div>

      <AddCashEntryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchEntries}
      />

      <CashRegisterFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        startDate={startDate}
        endDate={endDate}
        paymentMethod={paymentMethod}
        onApplyFilters={({ startDate: newStart, endDate: newEnd, paymentMethod: newMethod }) => {
          setStartDate(newStart);
          setEndDate(newEnd);
          setPaymentMethod(newMethod);
          setCurrentPage(1);
        }}
        onResetFilters={() => {
          setStartDate('');
          setEndDate('');
          setPaymentMethod('ALL');
          setCurrentPage(1);
        }}
      />

      <PopupModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja deletar o recebimento de "
        itemName={entryNameToDelete}
      />

      {error && <ErrorPopup message={error} onClose={() => setError(null)} />}
    </div>
  );
};

export default CashRegisterPage;

