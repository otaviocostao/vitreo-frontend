import React, { useState, useEffect } from 'react';
import InputField from './ui/InputField';
import FormSection from './FormSection';
import TextareaField from './ui/TextareaField';
import Button from './ui/Button';
import SelectField from './ui/SelectField';
import { createCliente } from '../services/clienteService';
import type { CustomerPayload, CustomerResponse } from '../types/customer';
import ErrorPopup from './ErrorPopup';
import { formatCPF } from '../lib/utils';
import { formatZipCode, formatPhone, formatRg } from '../helpers/formatters';
import { validateCPF, validatePhone, validateCEP } from '../lib/validators';
import { BRAZILIAN_STATE_OPTIONS, type BrazilianState } from '../lib/brazilianStates';


interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (customer: CustomerResponse) => void;
}

const AddClientModal: React.FC<AddClientModalProps> = ({ isOpen, onClose, onSubmit }) => {

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    nome: '', sobrenome: '', cpf: '', rg: '', genero: '', dataNascimento: '', naturalidade: '',
    logradouro: '', numero: '', bairro: '', complemento: '', cidade: '', estado: '', cep: '',
    telefone: '', telefoneSecundario: '', email: '',
    observacoes: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let processedValue = value;
    if (name === 'cpf') {
      processedValue = formatCPF(value);
    } else if (name === 'cep') {
      processedValue = formatZipCode(value);
    } else if (name === 'telefone' || name === 'telefoneSecundario') {
      processedValue = formatPhone(value);
    } else if (name === 'rg') {
      processedValue = formatRg(value);
    }
    setFormData(prev => ({ ...prev, [name]: processedValue }));
    if (errors[name]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      setFormData(formData);
      setError(null);
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Validation
    const validationErrors: Record<string, string> = {};
    if (!validateCPF(formData.cpf)) {
      validationErrors.cpf = 'CPF inválido';
    }
    if (!validateCEP(formData.cep)) {
      validationErrors.cep = 'CEP inválido';
    }
    if (!validatePhone(formData.telefone)) {
      validationErrors.telefone = 'Telefone inválido';
    }
    if (!validatePhone(formData.telefoneSecundario)) {
      validationErrors.telefoneSecundario = 'Telefone secundário inválido';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setError('Por favor, corrija os erros no formulário.');
      setIsLoading(false);
      return;
    }

    const cleanedCpf = formData.cpf.replace(/[^\d]/g, '');
    const cleanedRg = formData.rg.replace(/[^\d]/g, '');
    const cleanedTelefone = formData.telefone.replace(/[^\d]/g, '');
    const cleanedTelefoneSecundario = formData.telefoneSecundario.replace(/[^\d]/g, '');
    const cleanedCep = formData.cep.replace(/[^\d]/g, '');

    const customerPayload: CustomerPayload = {
      firstName: formData.nome,
      lastName: formData.sobrenome,
      cpf: cleanedCpf || undefined,
      rg: cleanedRg || undefined,
      birthDate: formData.dataNascimento || undefined,
      gender: formData.genero || undefined,
      naturality: formData.naturalidade || undefined,
      email: formData.email || undefined,
      phone: cleanedTelefone || undefined,
      secondaryPhone: cleanedTelefoneSecundario || undefined,
      street: formData.logradouro || '',
      number: formData.numero || '',
      neighborhood: formData.bairro || '',
      complement: formData.complemento || '',
      city: formData.cidade || '',
      state: (formData.estado || null) as BrazilianState | null,
      zipCode: cleanedCep || '',
      observations: formData.observacoes || undefined
    };

    try {
      const newCustomer = await createCliente(customerPayload);
      onSubmit(newCustomer);
      onClose();
    } catch (err) {
      setError('Falha ao cadastrar o cliente. Verifique os dados e tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 p-4 bg-black/60 flex justify-center items-center z-50 backdrop-blur-sm">
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg shadow-xl p-6 w-full max-w-4xl text-gray-800"
      >
        <h2 className="text-2xl font-bold mb-4 text-blue-600">Cadastrar novo cliente</h2>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-4">
            <FormSection title="Dados pessoais">
              <InputField label="Nome *" name="nome" value={formData.nome} onChange={handleChange} className="md:col-span-12 lg:col-span-6" required />
              <InputField label="Sobrenome *" name="sobrenome" value={formData.sobrenome} onChange={handleChange} className="md:col-span-12 lg:col-span-6" required />
              <InputField label="CPF" name="cpf" value={formData.cpf} onChange={handleChange} className="md:col-span-6 lg:col-span-3" error={errors.cpf} />
              <InputField label="RG" name="rg" value={formData.rg} onChange={handleChange} className="md:col-span-6 lg:col-span-3" />
              <SelectField label="Gênero" name="genero" value={formData.genero} onChange={handleChange} options={[{ value: 'masculino', label: 'Masculino' }, { value: 'feminino', label: 'Feminino' }, { value: 'outro', label: 'Outro' }]} className="md:col-span-4" />
              <InputField label="Nascimento" name="dataNascimento" type="date" value={formData.dataNascimento} onChange={handleChange} className="md:col-span-3" />
              <InputField label="Naturalidade" name="naturalidade" value={formData.naturalidade} onChange={handleChange} className="md:col-span-4" />
            </FormSection>

            <FormSection title="Endereço">
              <InputField label="Logradouro" name="logradouro" value={formData.logradouro} onChange={handleChange} className="md:col-span-8" />
              <InputField label="Número" name="numero" value={formData.numero} onChange={handleChange} className="md:col-span-3" />
              <InputField label="Bairro" name="bairro" value={formData.bairro} onChange={handleChange} className="md:col-span-3" />
              <InputField label="Cidade" name="cidade" value={formData.cidade} onChange={handleChange} className="md:col-span-3" />
              <SelectField label="Estado" id="add-client-estado" name="estado" value={formData.estado} onChange={handleChange} options={BRAZILIAN_STATE_OPTIONS} allowEmpty className="md:col-span-3" />
              <InputField label="CEP" name="cep" value={formData.cep} onChange={handleChange} className="md:col-span-3" error={errors.cep} />
              <InputField label="Complemento" name="complemento" value={formData.complemento} onChange={handleChange} className="md:col-span-9" />
            </FormSection>

            <FormSection title="Informações de contato">
              <InputField label="Telefone" name="telefone" type="tel" value={formData.telefone} onChange={handleChange} className="md:col-span-4" error={errors.telefone} />
              <InputField label="Tel. secundário" name="telefoneSecundario" type="tel" value={formData.telefoneSecundario} onChange={handleChange} className="md:col-span-4" error={errors.telefoneSecundario} />
              <InputField label="E-mail" name="email" type="email" value={formData.email} onChange={handleChange} className="md:col-span-4" />
            </FormSection>

            <FormSection title="Informações adicionais">
              <TextareaField label="Observações" name="observacoes" value={formData.observacoes} onChange={handleChange} className="md:col-span-11" id={''} />
            </FormSection>
          </div>
          <div className="flex justify-end items-center gap-4 mt-6 pt-4 border-t border-gray-200">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={isLoading}>
              {isLoading ? 'Cadastrando...' : 'Cadastrar'}
            </Button>
          </div>
        </form>
      </div>
      {error && (
        <ErrorPopup message={error} onClose={() => setError(null)} />
      )}
    </div>
  );
};

export default AddClientModal;