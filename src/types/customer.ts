import type { BrazilianState } from '../lib/brazilianStates';

export interface CustomerPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  secondaryPhone?: string;
  birthDate?: string;
  cpf?: string;
  rg?: string;
  gender?: string;
  naturality?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  complement?: string;
  city?: string;
  state?: BrazilianState | null;
  zipCode?: string;
  observations?: string;
  isActive?: boolean;
}

export interface CustomerResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  secondaryPhone: string;
  birthDate: string;
  cpf: string;
  rg: string;
  gender: string;
  naturality: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  city: string;
  state: BrazilianState | null;
  zipCode: string;
  observations: string;
  isActive: boolean;
}

export interface ClienteSimplificadoDTO {
  id: string;
  name: string;
}