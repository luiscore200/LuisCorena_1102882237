import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { EntidadesService } from './services/entidades.service';
import { Entidad } from './interfaces/entidad';
import { MessageService } from 'primeng/api';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-entidades',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    TableModule,
    ToastModule,
    ToolbarModule,
    DialogModule,
    InputTextModule,
    ReactiveFormsModule
  ],
  templateUrl: './entidades.component.html',
  styleUrl: './entidades.component.css',
  providers: [MessageService]
})
export default class EntidadesComponent {
  public entidadesService = inject(EntidadesService);
  private messageService = inject(MessageService);
  private fb = inject(FormBuilder);

  total = computed(() => this.entidadesService.entidades().length);
  selectedEntidades: Entidad[] = [];
  displayModal = false;
  editingId: number | null = null;

  form: FormGroup = this.fb.group({
    nombre:    ['', [Validators.required, Validators.maxLength(191)]],
    nit:       ['', [Validators.required, Validators.maxLength(191)]],
    direccion: ['', Validators.maxLength(191)],
    telefono:  ['', Validators.maxLength(191)],
    email:     ['', [Validators.email, Validators.maxLength(191)]],
  });

  openNew() {
    this.editingId = null;
    this.form.reset();
    this.displayModal = true;
  }

  edit(entidad: Entidad) {
    this.editingId = entidad.id;
    this.form.patchValue(entidad);
    this.displayModal = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.editingId) {
      this.entidadesService.update(this.editingId, this.form.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Entidad actualizada' });
          this.displayModal = false;
          this.entidadesService.refresh();
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar' })
      });
    } else {
      this.entidadesService.create(this.form.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Entidad creada' });
          this.displayModal = false;
          this.entidadesService.refresh();
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear' })
      });
    }
  }

  deleteSelected() {
    if (this.selectedEntidades.length === 0) return;
    this.entidadesService.deleteMultiple(this.selectedEntidades);
    this.selectedEntidades = [];
    this.messageService.add({ severity: 'success', summary: 'Eliminados', detail: 'Entidades eliminadas' });
  }
}