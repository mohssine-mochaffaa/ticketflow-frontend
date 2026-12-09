export interface TicketEvent {
  id: number | string;
  title: string;
  description?: string | null;
  category?: string | null;
  venue?: string | null;
  city?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  price?: number | null;
  availableSeats?: number | null;
  totalSeats?: number | null;
  status?: string | null;
}

export type EventAvailability = 'available' | 'full' | 'closed';
