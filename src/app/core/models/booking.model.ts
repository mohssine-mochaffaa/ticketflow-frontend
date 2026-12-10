import { TicketEvent } from './event.model';

export interface BookingRecord {
  id?: number | string;
  bookingId?: number | string;
  eventId?: number | string;
  eventTitle?: string;
  title?: string;
  event?: TicketEvent | null;
  quantity?: number;
  seats?: number;
  numberOfSeats?: number;
  status?: string;
  createdAt?: string;
  date?: string;
  totalPrice?: number;
  totalAmount?: number;
  amount?: number;
  price?: number;
}
