export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  createdAt: string;
}

export interface CustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
}

export interface ApiProblem {
  detail?: string;
  title?: string;
  status?: number;
}
