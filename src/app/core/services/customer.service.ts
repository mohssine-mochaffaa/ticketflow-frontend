import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Customer, CustomerRequest } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/customers`;
  get(id: number): Observable<Customer> { return this.http.get<Customer>(`${this.baseUrl}/${id}`); }
  create(data: CustomerRequest): Observable<Customer> { return this.http.post<Customer>(this.baseUrl, data); }
  update(id: number, data: CustomerRequest): Observable<Customer> { return this.http.put<Customer>(`${this.baseUrl}/${id}`, data); }
  closeAccount(id: number): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/${id}`); }
}
