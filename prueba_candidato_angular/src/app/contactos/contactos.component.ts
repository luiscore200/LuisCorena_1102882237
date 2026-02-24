import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { InputTextareaModule as TextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { EntidadesService } from '../entidades/services/entidades.service';
import { Contacto } from './interfaces/contactos';
import { ContactosService } from './services/contactos.service';

@Component({
  selector: 'app-contactos',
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
    ReactiveFormsModule,
    DropdownModule,
    TextareaModule
  ],
  templateUrl: './contactos.component.html',
  styleUrl: './contactos.component.css',
  providers: [MessageService]
})
export default class ContactosComponent {
  public contactosService = inject(ContactosService);
  public entidadesService = inject(EntidadesService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);

  total              = computed(() => this.contactosService.contactos().length);
  selectedContactos: Contacto[] = [];
  displayModal       = false;
  editingId: number | null = null;

  form: FormGroup = this.fb.group({
    nombre:           ['', [Validators.required, Validators.maxLength(191)]],
    identificacion:   ['', [Validators.required, Validators.maxLength(191)]],
    email:            ['', [Validators.required, Validators.email, Validators.maxLength(191)]],
    telefono:         ['', Validators.maxLength(191)],
    direccion:        ['', Validators.maxLength(191)],
    notas:            [''],
    fecha_nacimiento: [''],
    entidad_id:       [null, Validators.required],
  });

  openNew() {
    this.editingId = null;
    this.form.reset();
    this.displayModal = true;
  }

  edit(contacto: Contacto) {
    this.editingId = contacto.id;
    this.form.patchValue(contacto);
    this.displayModal = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.editingId) {
      this.contactosService.update(this.editingId, this.form.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Contacto actualizado' });
          this.displayModal = false;
          this.contactosService.refresh();
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar' })
      });
    } else {
      this.contactosService.create(this.form.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Creado', detail: 'Contacto creado' });
          this.displayModal = false;
          this.contactosService.refresh();
        },
        error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear' })
      });
    }
  }

  deleteSelected() {
    if (this.selectedContactos.length === 0) return;
    this.contactosService.deleteMultiple(this.selectedContactos);
    this.selectedContactos = [];
    this.messageService.add({ severity: 'success', summary: 'Eliminados', detail: 'Contactos eliminados' });
  }
}