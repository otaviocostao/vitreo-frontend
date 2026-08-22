import React, { useState, useEffect } from 'react';
import InputField from './ui/InputField';
import SelectField from './ui/SelectField';
import TextareaField from './ui/TextareaField';
import Button from './ui/Button';
import FormSection from './FormSection';
import ClienteSearch from './ClienteSearch';
import AddClientModal from './AddClientModal';
import ErrorPopup from './ErrorPopup';
import type { CustomerResponse } from '../types/customer';
import type { CashEntryPayload, PaymentMethod } from '../types/cashRegister';
import { createCashEntry } from '../services/cashRegisterService';
import { formatCurrency, parseCurrency } from '../helpers/formatters';
import { X, UserPlus, UserCheck } from 'lucide-react';

interface AddCashEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddCashEntryModal: React.FC<AddCashEntryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const getTodayDateString = () => new Date().toISOString().split('T')[0];

  const [clientMode, setClientMode] = useState<'search' | 'manual'>('search');
  const [selectedCliente, setSelectedCliente] = useState<CustomerResponse | null>(null);
  const [manualClientName, setManualClientName] = useState('');

  const [amountRaw, setAmountRaw] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [installments, setInstallments] = useState('1');
  const [entryDate, setEntryDate] = useState(getTodayDateString());
  const [description, setDescription] = useState('');

  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setClientMode('search');
      setSelectedCliente(null);
      setManualClientName('');
      setAmountRaw('');
      setPaymentMethod('CASH');
      setInstallments('1');
      setEntryDate(getTodayDateString());
      setDescription('');
      setError(null);
      setFieldErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(e.target.value, false);
    setAmountRaw(formatted);
    if (fieldErrors.amount) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.amount;
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const errors: Record<string, string> = {};

    let clientName = '';
    let customerId: string | undefined = undefined;

    if (clientMode === 'search') {
      if (!selectedCliente) {
        errors.client = 'Selecione um cliente cadastrado ou altere para nome avulso.';
      } else {
        clientName = `${selectedCliente.firstName} ${selectedCliente.lastName}`.trim();
        customerId = selectedCliente.id;
      }
    } else {
      if (!manualClientName.trim()) {
        errors.manualClient = 'Informe o nome do cliente.';
      } else {
        clientName = manualClientName.trim();
      }
    }

    const numAmount = parseCurrency(amountRaw);
    if (numAmount <= 0) {
      errors.amount = 'Informe um valor maior que zero.';
    }

    const numInstallments = parseInt(installments, 10);
    if (isNaN(numInstallments) || numInstallments < 1) {
      errors.installments = 'Número de parcelas inválido.';
    }

    if (!entryDate) {
      errors.entryDate = 'Informe a data do recebimento.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    const payload: CashEntryPayload = {
      clientName,
      customerId,
      amount: numAmount,
      paymentMethod,
      installments: numInstallments,
      entryDate,
      description: description.trim() || undefined,
    };

    try {
      await createCashEntry(payload);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Falha ao registrar recebimento no caixa. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 p-4 bg-black/60 flex justify-center items-center z-50 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl text-gray-800 relative"
        >
          <div className="flex justify-between items-center pb-3 mb-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-blue-600">
              Registrar Recebimento no Caixa
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-5 max-h-[70vh] pr-2">
              <FormSection title="Identificação do Cliente">
                <div className="md:col-span-12 flex gap-2 items-center">
                  <span className="text-xs font-semibold text-gray-600">
                    Origem do Cliente:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setClientMode('search');
                        setFieldErrors((prev) => ({ ...prev, client: '', manualClient: '' }));
                      }}
                      className={`px-3 py-1 text-xs rounded-full border cursor-pointer transition ${clientMode === 'search'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold'
                        : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                      <UserCheck size={12} className="inline mr-1" />
                      Cliente Cadastrado
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setClientMode('manual');
                        setFieldErrors((prev) => ({ ...prev, client: '', manualClient: '' }));
                      }}
                      className={`px-3 py-1 text-xs rounded-full border cursor-pointer transition ${clientMode === 'manual'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold'
                        : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                      <UserPlus size={12} className="inline mr-1" />
                      Cliente Avulso
                    </button>
                  </div>
                </div>

                {clientMode === 'search' ? (
                  <div className="md:col-span-12">
                    <ClienteSearch
                      selectedCliente={selectedCliente}
                      onClienteSelect={setSelectedCliente}
                      onOpenClientModal={() => setIsAddClientModalOpen(true)}
                      isEditMode={false}
                    />
                    {fieldErrors.client && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.client}</p>
                    )}
                  </div>
                ) : (
                  <InputField
                    label="Nome do Cliente *"
                    id="manualClientName"
                    placeholder="Ex: João da Silva"
                    value={manualClientName}
                    onChange={(e) => {
                      setManualClientName(e.target.value);
                      if (fieldErrors.manualClient) {
                        setFieldErrors((prev) => ({ ...prev, manualClient: '' }));
                      }
                    }}
                    className="md:col-span-12"
                    error={fieldErrors.manualClient}
                  />
                )}
              </FormSection>

              <FormSection title="Dados do Pagamento">
                <InputField
                  label="Valor Recebido (R$) *"
                  id="amount"
                  placeholder="0,00"
                  value={amountRaw}
                  onChange={handleAmountChange}
                  className="md:col-span-6"
                  error={fieldErrors.amount}
                />

                <SelectField
                  label="Forma de Pagamento *"
                  id="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="md:col-span-6"
                  options={[
                    { value: 'CASH', label: 'Dinheiro' },
                    { value: 'CREDIT_CARD', label: 'Cartão de Crédito' },
                    { value: 'DEBIT_CARD', label: 'Cartão de Débito' },
                    { value: 'PIX', label: 'PIX' },
                    { value: 'BANK_SLIP', label: 'Boleto Bancário' },
                    { value: 'OTHER', label: 'Outro' },
                  ]}
                />

                <InputField
                  label="Número de Parcelas *"
                  id="installments"
                  type="number"
                  min={1}
                  value={installments}
                  onChange={(e) => setInstallments(e.target.value)}
                  className="md:col-span-6"
                  error={fieldErrors.installments}
                />

                <InputField
                  label="Data do Recebimento *"
                  id="entryDate"
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="md:col-span-6"
                  error={fieldErrors.entryDate}
                />
              </FormSection>

              <FormSection title="Observações">
                <TextareaField
                  label="Descrição / Detalhes do Recebimento"
                  id="description"
                  placeholder="Ex: Parcela 1/5 da promissória, compra de óculos à vista, etc."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="md:col-span-12"
                />
              </FormSection>
            </div>

            <div className="flex justify-end items-center gap-3 mt-6 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading}>
                {isLoading ? 'Salvando...' : 'Salvar'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {isAddClientModalOpen && (
        <AddClientModal
          isOpen={isAddClientModalOpen}
          onClose={() => setIsAddClientModalOpen(false)}
          onSubmit={(newClient) => {
            setSelectedCliente(newClient);
            setClientMode('search');
            setIsAddClientModalOpen(false);
          }}
        />
      )}

      {error && <ErrorPopup message={error} onClose={() => setError(null)} />}
    </>
  );
};

export default AddCashEntryModal;
