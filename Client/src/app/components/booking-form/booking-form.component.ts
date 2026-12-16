import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { finalize } from 'rxjs';

import { Booking } from '../../core/models/booking.model';
import { CreateBookingRequest } from '../../core/models/create-booking-request.model';
import { BookingService } from '../../core/services/booking.service';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import {
  formatDateLabel,
  isValidDateInput,
  minutesFromTime,
  toDateInputValue,
  toTimeValue
} from '../../core/utils/date-time.util';

interface BookingFormControls {
  title: FormControl<string>;
  bookedBy: FormControl<string>;
  startTime: FormControl<string>;
  endTime: FormControl<string>;
}

interface BookingTimeErrors {
  invalidTime?: true;
  endBeforeStart?: true;
  outsideWorkingHours?: true;
  tooLong?: true;
  past?: true;
}

const WORKING_START_MINUTES = 8 * 60;
const WORKING_END_MINUTES = 20 * 60;
const MAX_DURATION_MINUTES = 4 * 60;

function timeRangeValidator(
  getDate: () => string,
  getToday: () => string
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const group = control as FormGroup<BookingFormControls>;
    const start = minutesFromTime(group.controls.startTime.value);
    const end = minutesFromTime(group.controls.endTime.value);

    if (start === null || end === null) {
      return { invalidTime: true } satisfies BookingTimeErrors;
    }

    const errors: BookingTimeErrors = {};

    if (end <= start) {
      errors.endBeforeStart = true;
    }

    if (start < WORKING_START_MINUTES || end > WORKING_END_MINUTES) {
      errors.outsideWorkingHours = true;
    }

    if (end - start > MAX_DURATION_MINUTES) {
      errors.tooLong = true;
    }

    const date = getDate();
    if (isValidDateInput(date)) {
      if (date < getToday()) {
        errors.past = true;
      } else if (date === getToday()) {
        const now = new Date();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();
        if (start < nowMinutes) {
          errors.past = true;
        }
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };
}

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css'
})
export class BookingFormComponent implements OnInit {
  @Input({ required: true }) roomId!: number;
  @Input({ required: true }) date!: string;
  @Input() roomName = '';

  @Output() readonly bookingCreated = new EventEmitter<Booking>();
  @Output() readonly closed = new EventEmitter<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly bookingService = inject(BookingService);

  readonly form: FormGroup<BookingFormControls>;
  saving = false;
  formError = '';
  private submitted = false;

  constructor() {
    this.form = this.formBuilder.group<BookingFormControls>(
      {
        title: this.formBuilder.nonNullable.control('', [
          Validators.required,
          Validators.maxLength(120)
        ]),
        bookedBy: this.formBuilder.nonNullable.control('', [
          Validators.required,
          Validators.maxLength(120)
        ]),
        startTime: this.formBuilder.nonNullable.control('09:00', [Validators.required]),
        endTime: this.formBuilder.nonNullable.control('10:00', [Validators.required])
      },
      {
        validators: [
          timeRangeValidator(
            () => this.date,
            () => this.today
          )
        ]
      }
    );
  }

  ngOnInit(): void {
    this.form.reset(this.suggestedTimes());
  }

  get today(): string {
    return toDateInputValue(new Date());
  }

  get dateLabel(): string {
    return formatDateLabel(this.date);
  }

  get dateInvalid(): boolean {
    return !isValidDateInput(this.date);
  }

  get titleError(): string | null {
    const control = this.form.controls.title;
    if (!control.touched || control.valid) {
      return null;
    }

    if (control.hasError('required')) {
      return 'Enter a title for the booking.';
    }

    return 'Keep the title to 120 characters or fewer.';
  }

  get bookedByError(): string | null {
    const control = this.form.controls.bookedBy;
    if (!control.touched || control.valid) {
      return null;
    }

    if (control.hasError('required')) {
      return 'Enter the name or email of the person booking.';
    }

    return 'Keep the name to 120 characters or fewer.';
  }

  get startTimeError(): string | null {
    if (!this.timeFeedbackVisible) {
      return null;
    }

    if (this.form.controls.startTime.hasError('required')) {
      return 'Select a start time.';
    }

    if (this.form.hasError('invalidTime')) {
      return 'Enter a valid start time.';
    }

    if (this.form.hasError('past')) {
      return 'The booking cannot start in the past.';
    }

    return null;
  }

  get endTimeError(): string | null {
    if (!this.timeFeedbackVisible) {
      return null;
    }

    if (this.form.controls.endTime.hasError('required')) {
      return 'Select an end time.';
    }

    if (this.form.hasError('endBeforeStart')) {
      return 'End time must be after the start time.';
    }

    if (this.form.hasError('tooLong')) {
      return 'A booking cannot exceed four hours.';
    }

    return null;
  }

  get timeRangeError(): string | null {
    if (!this.timeFeedbackVisible) {
      return null;
    }

    return this.form.hasError('outsideWorkingHours')
      ? 'Bookings must be within working hours (08:00–20:00).'
      : null;
  }

  private get timeFeedbackVisible(): boolean {
    return (
      this.submitted ||
      this.form.controls.startTime.touched ||
      this.form.controls.endTime.touched
    );
  }

  submit(): void {
    if (this.saving) {
      return;
    }

    this.formError = '';
    this.submitted = true;

    if (this.dateInvalid) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: CreateBookingRequest = {
      roomId: this.roomId,
      title: value.title.trim(),
      bookedBy: value.bookedBy.trim(),
      startTime: `${this.date}T${value.startTime}:00`,
      endTime: `${this.date}T${value.endTime}:00`
    };

    this.saving = true;

    this.bookingService
      .createBooking(request)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (booking) => {
          this.form.reset(this.suggestedTimes());
          this.submitted = false;
          this.bookingCreated.emit(booking);
        },
        error: (error: unknown) => {
          this.formError = getApiErrorMessage(error);
        }
      });
  }

  cancel(): void {
    if (this.saving) {
      return;
    }

    this.closed.emit();
  }

  private suggestedTimes(): { startTime: string; endTime: string } {
    if (this.date !== this.today) {
      return { startTime: '09:00', endTime: '10:00' };
    }

    const now = new Date();
    const roundedStart =
      Math.ceil((now.getHours() * 60 + now.getMinutes()) / 30) * 30;
    const start = Math.min(
      Math.max(roundedStart, WORKING_START_MINUTES),
      WORKING_END_MINUTES - 60
    );
    const end = Math.min(start + 60, WORKING_END_MINUTES);

    return { startTime: toTimeValue(start), endTime: toTimeValue(end) };
  }
}
