import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { StateContacto } from '../interfaces/state-contactos';
import { Contacto } from '../interfaces/contactos';

@Injectable({
  providedIn: 'root'
})
export class ContactosService {
  private http = inject(HttpClient);
  url: string = "http://127.0.0.1:8000/api/";

  #state = signal<StateContacto>({
    loading: true,
    contactos: []
  });

  contactos = computed(() => this.#state().contactos);
  loading   = computed(() => this.#state().loading);

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.#state.set({ loading: true, contactos: [] });
    this.http.get<Contacto[]>(`${this.url}contactos`).subscribe({
      next:  (res) => this.#state.set({ loading: false, contactos: res }),
      error: (err) => {
        console.error('Error al cargar contactos:', err);
        this.#state.set({ loading: false, contactos: [] });
      }
    });
  }

  create(contacto: Partial<Contacto>) {
    return this.http.post<Contacto>(`${this.url}contactos`, contacto);
  }

  update(id: number, contacto: Partial<Contacto>) {
    return this.http.put<Contacto>(`${this.url}contactos/${id}`, contacto);
  }

  delete(contacto: Contacto): void {
    this.http.delete(`${this.url}contactos/${contacto.id}`).subscribe({
      next:  () => this.refresh(),
      error: (err) => console.error('Error al eliminar:', err)
    });
  }

  deleteMultiple(contactos: Contacto[]): void {
    let completed = 0;
    contactos.forEach(c => {
      this.http.delete(`${this.url}contactos/${c.id}`).subscribe({
        next: () => {
          completed++;
          if (completed === contactos.length) this.refresh();
        },
        error: (e) => console.error('Error al eliminar:', e)
      });
    });
  }
}