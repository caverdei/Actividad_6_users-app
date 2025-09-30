import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

export interface User {
  _id: string;
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  image: string;
}

export interface UsersPage {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  results: User[];
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private API_BASE = 'https://peticiones.online/api';

  constructor(private http: HttpClient) {}

  getUsers(page = 1): Observable<UsersPage> {
    return this.http.get<UsersPage>(`${this.API_BASE}/users?page=${page}`);
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.API_BASE}/users/${id}`);
  }

  
  createUser(payload: Partial<User> & { password: string }): Observable<User> {
    return this.http.post<User>(`${this.API_BASE}/users`, payload);
  }

  updateUser(id: string, payload: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.API_BASE}/users/${id}`, payload);
  }

  deleteUser(id: number | string): Observable<User> {
    console.log('el servide recibe', id);
    return this.http.delete<User>(`${this.API_BASE}/users/${id}`);
  }

  //Tener en cuenta que estan los dos tipos de ID
  async findByAlphaId(alphaId: string): Promise<User | null> {
    const first = await firstValueFrom(this.getUsers(1));
    let all = [...(first.results ?? [])];
    for (let p = 2; p <= (first.total_pages ?? 1); p++) {
      const pg = await firstValueFrom(this.getUsers(p));
      all = all.concat(pg.results ?? []);
    }
    return all.find(u => u._id === alphaId) ?? null;
  }
  
}
