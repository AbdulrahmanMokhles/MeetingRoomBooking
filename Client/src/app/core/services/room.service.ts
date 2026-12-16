import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, switchMap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Room } from '../models/room.model';

interface RoomApiDto {
  id: number;
  name: string;
  capacity: number;
  floor: number;
}

function toRoom(dto: RoomApiDto): Room {
  return {
    id: dto.id,
    name: dto.name,
    capacity: dto.capacity,
    floor: dto.floor
  };
}

@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly http = inject(HttpClient);
  private readonly roomsUrl = `${environment.apiBaseUrl}/rooms`;

  getRooms(): Observable<Room[]> {
    return this.http
      .get<RoomApiDto[]>(this.roomsUrl)
      .pipe(map((dtos) => dtos.map(toRoom)));
  }

  getRoomById(id: number): Observable<Room> {
    return this.getRooms().pipe(
      switchMap((rooms) => {
        const room = rooms.find((candidate) => candidate.id === id);
        return room
          ? of(room)
          : throwError(() => new Error('The selected room could not be found.'));
      })
    );
  }
}
