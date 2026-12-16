export interface Booking {
  id: number;
  roomId: number;
  title: string;
  bookedBy: string;
  /** Local date-time in ISO form, for example `2026-12-14T09:00:00`. */
  startTime: string;
  /** Local date-time in ISO form, for example `2026-12-14T10:00:00`. */
  endTime: string;
  createdAt: string;
}
