import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'rooms' },
  {
    path: 'rooms',
    title: 'Rooms · Meeting Room Booking',
    loadComponent: () =>
      import('./pages/rooms/rooms-page.component').then(
        (module) => module.RoomsPageComponent
      )
  },
  {
    path: 'rooms/:id',
    title: 'Room schedule · Meeting Room Booking',
    loadComponent: () =>
      import('./pages/room-schedule/room-schedule-page.component').then(
        (module) => module.RoomSchedulePageComponent
      )
  },
  { path: '**', redirectTo: 'rooms' }
];
