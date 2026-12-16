import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { BookingFormComponent } from '../../components/booking-form/booking-form.component';
import { Booking } from '../../core/models/booking.model';
import { Room } from '../../core/models/room.model';
import { BookingService } from '../../core/services/booking.service';
import { RoomService } from '../../core/services/room.service';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import {
  durationLabel,
  formatDateLabel,
  formatTime,
  isValidDateInput,
  toDateInputValue
} from '../../core/utils/date-time.util';

interface Notice {
  type: 'success' | 'error';
  message: string;
}

@Component({
  selector: 'app-room-schedule-page',
  standalone: true,
  imports: [RouterLink, BookingFormComponent],
  templateUrl: './room-schedule-page.component.html',
  styleUrl: './room-schedule-page.component.css'
})
export class RoomSchedulePageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly roomService = inject(RoomService);
  private readonly bookingService = inject(BookingService);
  private readonly destroyRef = inject(DestroyRef);

  readonly today = toDateInputValue(new Date());
  readonly formatTime = formatTime;
  readonly durationLabel = durationLabel;

  roomId = 0;
  room: Room | null = null;
  roomLoading = true;
  roomError = '';

  selectedDate = this.today;
  bookings: Booking[] = [];
  bookingsLoading = true;
  bookingsError = '';

  formOpen = false;
  notice: Notice | null = null;
  cancellingId: number | null = null;

  private previousDate = '';
  private bookingsRequestId = 0;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.roomLoading = false;
      this.bookingsLoading = false;
      this.roomError = 'That room could not be found. Choose a room from the list.';
      return;
    }

    this.roomId = id;
    this.loadRoom();

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const requestedDate = params.get('date');
        const date = isValidDateInput(requestedDate) ? requestedDate : this.today;

        if (date !== this.previousDate) {
          this.formOpen = false;
          this.notice = null;
          this.previousDate = date;
        }

        this.selectedDate = date;
        this.loadBookings();
      });
  }

  get selectedDateLabel(): string {
    return formatDateLabel(this.selectedDate);
  }

  get isTodaySelected(): boolean {
    return this.selectedDate === this.today;
  }

  loadRoom(): void {
    this.roomLoading = true;
    this.roomError = '';

    this.roomService
      .getRoomById(this.roomId)
      .pipe(finalize(() => (this.roomLoading = false)))
      .subscribe({
        next: (room) => {
          this.room = room;
        },
        error: (error: unknown) => {
          this.room = null;
          this.roomError = getApiErrorMessage(error);
        }
      });
  }

  loadBookings(): void {
    const requestId = ++this.bookingsRequestId;

    this.bookingsLoading = true;
    this.bookingsError = '';

    this.bookingService
      .getRoomBookings(this.roomId, this.selectedDate)
      .pipe(
        finalize(() => {
          if (requestId === this.bookingsRequestId) {
            this.bookingsLoading = false;
          }
        })
      )
      .subscribe({
        next: (bookings) => {
          if (requestId !== this.bookingsRequestId) {
            return;
          }
          this.bookings = bookings;
        },
        error: (error: unknown) => {
          if (requestId !== this.bookingsRequestId) {
            return;
          }
          this.bookings = [];
          this.bookingsError = getApiErrorMessage(error);
        }
      });
  }

  onDateSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    if (!isValidDateInput(value)) {
      input.value = this.selectedDate;
      return;
    }

    if (value === this.selectedDate) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { date: value },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  goToToday(): void {
    if (this.isTodaySelected) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { date: this.today },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  toggleForm(): void {
    this.formOpen = !this.formOpen;
    if (this.formOpen) {
      this.notice = null;
    }
  }

  closeForm(): void {
    this.formOpen = false;
  }

  onBookingCreated(booking: Booking): void {
    this.formOpen = false;
    this.notice = {
      type: 'success',
      message: `“${booking.title}” was booked from ${formatTime(booking.startTime)} to ${formatTime(booking.endTime)}.`
    };
    this.loadBookings();
  }

  cancelBooking(booking: Booking): void {
    if (this.cancellingId !== null) {
      return;
    }

    const confirmed = window.confirm(
      `Cancel “${booking.title}” booked by ${booking.bookedBy}?`
    );

    if (!confirmed) {
      return;
    }

    this.cancellingId = booking.id;
    this.notice = null;

    this.bookingService
      .cancelBooking(booking.id)
      .pipe(finalize(() => (this.cancellingId = null)))
      .subscribe({
        next: () => {
          this.notice = {
            type: 'success',
            message: `“${booking.title}” was cancelled.`
          };
          this.loadBookings();
        },
        error: (error: unknown) => {
          this.notice = {
            type: 'error',
            message: getApiErrorMessage(error)
          };
        }
      });
  }
}
