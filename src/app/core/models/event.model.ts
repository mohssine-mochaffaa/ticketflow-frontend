export interface TicketEvent {
  id: number | string;
  title: string;
  summary?: string | null;
  description?: string | null;
  category?: string | null;
  venue?: string | null;
  city?: string | null;
  startsAt?: string | null;
  date?: string | null;
  endsAt?: string | null;
  price?: number | null;
  availableSeats?: number | null;
  remainingSeats?: number | null;
  totalSeats?: number | null;
  status?: string | null;
  availability?: string | null;
}

export type EventAvailability = 'available' | 'full' | 'closed';
