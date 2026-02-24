import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { StateEntidad } from '../interfaces/state-entidad';
import { Entidad } from '../interfaces/entidad';

@Injectable({
  providedIn: 'root'
})
export class EntidadesService {
  private http = inject(HttpClient);
  url: string = "http://127.0.0.1:8000/api/";

  #state = signal<StateEntidad>({
    loading: true,
    entidades: []
  });

  entidades = computed(() => this.#state().entidades);
  loading = computed(() => this.#state().loading);

  constructor() {
    console.log(' EntidadesService inicializado');
    console.log(' URL base:', this.url);
    this.refresh();
  }

  refresh(): void {
    console.log(' Iniciando refresh...');
    this.#state.set({ loading: true, entidades: [] });

    this.http.get<Entidad[]>(`${this.url}entidades`).subscribe({
      next: (res) => {
        console.log(' Respuesta recibida:', res);
        console.log(' Total entidades:', res.length);
        this.#state.set({ loading: false, entidades: res });
        console.log(' Estado actualizado:', this.#state());
      },
      error: (error) => {
        console.error(' Error al cargar entidades:');
        console.error('  Status:', error.status);
        console.error('  Message:', error.message);
        console.error('  URL:', error.url);
        console.error('  Full error:', error);
        this.#state.set({ loading: false, entidades: [] });
      }
    });
  }

  create(entidad: Partial<Entidad>) {
    console.log(' Creando entidad:', entidad);
    return this.http.post<Entidad>(`${this.url}entidades`, entidad);
  }

  update(id: number, entidad: Partial<Entidad>) {
    console.log(' Actualizando entidad id:', id, entidad);
    return this.http.put<Entidad>(`${this.url}entidades/${id}`, entidad);
  }

  delete(entidad: Entidad): void {
    console.log(' Eliminando entidad:', entidad);
    this.http.delete<Entidad>(`${this.url}entidades/${entidad.id}`).subscribe({
      next: () => {
        console.log(' Entidad eliminada, refrescando...');
        this.refresh();
      },
      error: (error) => console.error(' Error al eliminar:', error)
    });
  }

  deleteMultiple(entidades: Entidad[]): void {
    console.log(' Eliminando múltiples entidades:', entidades.length);
    const deletes = entidades.map(e =>
      this.http.delete(`${this.url}entidades/${e.id}`)
    );
    let completed = 0;
    deletes.forEach(req => req.subscribe({
      next: () => {
        completed++;
        console.log(` Eliminada ${completed}/${deletes.length}`);
        if (completed === deletes.length) this.refresh();
      },
      error: (e) => console.error(' Error al eliminar:', e)
    }));
  }
}