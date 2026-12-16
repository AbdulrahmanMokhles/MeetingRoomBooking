import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Room } from '../../core/models/room.model';
import { RoomService } from '../../core/services/room.service';
import { getApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-rooms-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './rooms-page.component.html',
  styleUrl: './rooms-page.component.css'
})
export class RoomsPageComponent implements OnInit {
  private readonly roomService = inject(RoomService);

  rooms: Room[] = [];
  loading = true;
  errorMessage = '';
  readonly skeletons = [1, 2, 3, 4, 5, 6];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';

    this.roomService
      .getRooms()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (rooms) => {
          this.rooms = rooms;
        },
        error: (error: unknown) => {
          this.rooms = [];
          this.errorMessage = getApiErrorMessage(error);
        }
      });
  }
}
