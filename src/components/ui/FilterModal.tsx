import React, { useState, useEffect, useMemo } from 'react';
import Modal from './Modal';
import InputField from './InputField';
import SelectField from './SelectField';
import Button from './Button';
import { Calendar, FilterX, RotateCcw } from 'lucide-react';

export interface SelectFilterOption {
  value: string;
  label: string;
}

export interface SelectFilterField {
  id: string;
  label: string;
  value: string;
  options: SelectFilterOption[];
}

export interface FilterApplyParams {
  startDate?: string;
  endDate?: string;
  selectValues: Record<string, string>;
}

export interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  maxWidth?: string;

  // Configuration for date filtering
  showDateFilter?: boolean;
  startDateLabel?: string;
  endDateLabel?: string;
  startDate?: string;
  endDate?: string;

  // Configuration for dropdown select filters
  selectFields?: SelectFilterField[];

  // Custom fields
  children?: React.ReactNode;

  // Actions
  onApply: (params: FilterApplyParams) => void;
  onClear?: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  title = 'Filtros',
  maxWidth = 'max-w-lg',
  showDateFilter = false,
  startDateLabel = 'Data Inicial',
  endDateLabel = 'Data Final',
  startDate = '',
  endDate = '',
  selectFields = [],
  children,
  onApply,
  onClear,
}) => {
  const getTodayDateString = () => new Date().toISOString().split('T')[0];

  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);
  const [tempSelectValues, setTempSelectValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setTempStartDate(startDate);
      setTempEndDate(endDate);

      const initialSelects: Record<string, string> = {};
      selectFields.forEach((field) => {
        initialSelects[field.id] = field.value;
      });
      setTempSelectValues(initialSelects);
    }
  }, [isOpen, startDate, endDate, selectFields]);

  const todayStr = getTodayDateString();
  const isDateDifferentFromToday = tempStartDate !== todayStr || tempEndDate !== todayStr;

  const handleSetToday = () => {
    setTempStartDate(todayStr);
    setTempEndDate(todayStr);
  };

  const handleSelectChange = (id: string, value: string) => {
    setTempSelectValues((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const hasTempFilters = useMemo(() => {
    if (tempStartDate || tempEndDate) return true;
    return Object.values(tempSelectValues).some(
      (val) => val !== 'ALL' && val !== '' && val !== undefined
    );
  }, [tempStartDate, tempEndDate, tempSelectValues]);

  const handleReset = () => {
    setTempStartDate('');
    setTempEndDate('');

    const resetSelects: Record<string, string> = {};
    selectFields.forEach((field) => {
      resetSelects[field.id] = field.options.some((o) => o.value === 'ALL')
        ? 'ALL'
        : field.options[0]?.value || '';
    });
    setTempSelectValues(resetSelects);

    if (onClear) {
      onClear();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply({
      startDate: tempStartDate,
      endDate: tempEndDate,
      selectValues: tempSelectValues,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={maxWidth}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {showDateFilter && isDateDifferentFromToday && (
            <div className="flex justify-between items-center bg-blue-50/60 p-3 rounded-lg border border-blue-100">
              <span className="text-xs font-medium text-blue-800 flex items-center gap-1.5">
                <Calendar size={14} className="text-blue-600" />
                Período dos Lançamentos
              </span>
              <button
                type="button"
                onClick={handleSetToday}
                className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-white border border-blue-200 rounded-md hover:bg-blue-50 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                Definir como Hoje
              </button>
            </div>
          )}

          {showDateFilter && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="tempStartDate"
                type="date"
                label={startDateLabel}
                value={tempStartDate}
                onChange={(e) => setTempStartDate(e.target.value)}
              />
              <InputField
                id="tempEndDate"
                type="date"
                label={endDateLabel}
                value={tempEndDate}
                onChange={(e) => setTempEndDate(e.target.value)}
              />
            </div>
          )}

          {selectFields.map((field) => (
            <SelectField
              key={field.id}
              id={field.id}
              label={field.label}
              value={tempSelectValues[field.id] || field.value}
              onChange={(e) => handleSelectChange(field.id, e.target.value)}
              options={field.options}
            />
          ))}

          {children}
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleReset}
            disabled={!hasTempFilters}
            className="px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-100"
          >
            <FilterX size={14} />
            Limpar Filtros
          </button>

          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" className="flex items-center gap-1.5">
              Aplicar
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default FilterModal;
