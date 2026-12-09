export type AdminEventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'CLOSED';

export interface AdminEventRequest {
  title: string;
  summary: string;
  description: string;
  date: string;
  venue: string;
  city: string;
  category: string;
  price: number;
  capacity: number;
}

export interface AdminEvent extends AdminEventRequest {
  id: number;
  status: AdminEventStatus;
  bookedSeats: number;
  remainingSeats: number;
}

export interface AdminEventPage {
  content: AdminEvent[];
  number: number;
  totalPages: number;
  totalElements: number;
}
