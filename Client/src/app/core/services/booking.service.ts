import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Booking } from '../models/booking.model';
import { CreateBookingRequest } from '../models/create-booking-request.model';

interface BookingApiDto {
  id: number;
  roomId: number;
  title?: string | null;
  bookedBy?: string | null;
  startTime: string;
  endTime: string;
  createdAt?: string | null;
}

function isBookingApiDto(value: unknown): value is BookingApiDto {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['id'] === 'number' &&
    typeof candidate['roomId'] === 'number' &&
    typeof candidate['startTime'] === 'string' &&
    typeof candidate['endTime'] === 'string'
  );
}

function toBooking(dto: BookingApiDto): Booking {
  return {
    id: dto.id,
    roomId: dto.roomId,
    title: dto.title ?? '',
    bookedBy: dto.bookedBy ?? '',
    startTime: dto.startTime,
    endTime: dto.endTime,
    createdAt: dto.createdAt ?? ''
  };
}

function compareBookings(left: Booking, right: Booking): number {
  const start = left.startTime.localeCompare(right.startTime);
  if (start !== 0) {
    return start;
  }

  const end = left.endTime.localeCompare(right.endTime);
  return end !== 0 ? end : left.id - right.id;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly bookingsUrl = `${environment.apiBaseUrl}/bookings`;
  private readonly roomsUrl = `${environment.apiBaseUrl}/rooms`;

  getRoomBookings(roomId: number, date: string): Observable<Booking[]> {
    return this.http
      .get<BookingApiDto[] | null>(`${this.roomsUrl}/${roomId}/bookings`, {
        params: { date }
      })
      .pipe(
        map((dtos) => {
          if (!Array.isArray(dtos) || !dtos.every(isBookingApiDto)) {
            throw new Error(
              'The server returned an unexpected booking list. Please try again.'
            );
          }

          return dtos.map(toBooking).sort(compareBookings);
        })
      );
  }

  createBooking(request: CreateBookingRequest): Observable<Booking> {
    return this.http
      .post<BookingApiDto | null>(this.bookingsUrl, request)
      .pipe(
        map((dto) => {
          if (!isBookingApiDto(dto)) {
            throw new Error(
              'The server returned an unexpected booking response. Please try again.'
            );
          }

          return toBooking(dto);
        })
      );
  }

  cancelBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.bookingsUrl}/${id}`);
  }
}
