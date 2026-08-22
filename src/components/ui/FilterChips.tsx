import React from 'react';
import { X } from 'lucide-react';

export interface FilterChipItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onRemove?: () => void;
}

interface FilterChipsProps {
  chips: FilterChipItem[];
  label?: string;
  className?: string;
}

const FilterChips: React.FC<FilterChipsProps> = ({
  chips,
  label = 'Filtros aplicados:',
  className = '',
}) => {
  if (!chips || chips.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 pt-1 ${className}`}>
      {label && <span className="text-xs font-medium text-gray-400">{label}</span>}
      {chips.map((chip) => (
        <span
          key={chip.id}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-gray-600 bg-gray-100 border border-gray-200"
        >
          {chip.icon}
          <span>{chip.label}</span>
          {chip.onRemove && (
            <button
              type="button"
              onClick={chip.onRemove}
              className="hover:text-gray-900 cursor-pointer ml-0.5 focus:outline-none"
              title={`Remover filtro ${chip.label}`}
            >
              <X size={12} />
            </button>
          )}
        </span>
      ))}
    </div>
  );
};

export default FilterChips;
