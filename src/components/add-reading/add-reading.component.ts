
import { Component, inject, signal, input, output, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BpService, BpReading } from '../../services/bp.service';

@Component({
  selector: 'app-add-reading',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-fade-in">
      <h2 class="text-xl font-bold text-slate-800 mb-6">
        {{ readingToEdit() ? 'Editar Medición' : 'Nueva Medición' }}
      </h2>
      
      <form (ngSubmit)="submit()" class="space-y-5">
        
        <div>
            <label class="block text-xs font-semibold text-slate-500 uppercase mb-2">Fecha y Hora</label>
            <input 
              type="datetime-local" 
              [(ngModel)]="datetime" 
              name="datetime" 
              class="w-full text-lg p-3 bg-slate-50 border-slate-200 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none text-slate-800"
              required
            >
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-500 uppercase mb-2">Sistólica (Alta)</label>
            <input 
              type="number" 
              [(ngModel)]="systolic" 
              name="systolic" 
              class="w-full text-2xl font-bold p-3 bg-slate-50 border-slate-200 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none text-center text-slate-800 placeholder-slate-300" 
              placeholder="120"
              required
              min="50"
              max="250"
            >
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 uppercase mb-2">Diastólica (Baja)</label>
            <input 
              type="number" 
              [(ngModel)]="diastolic" 
              name="diastolic" 
              class="w-full text-2xl font-bold p-3 bg-slate-50 border-slate-200 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none text-center text-slate-800 placeholder-slate-300" 
              placeholder="80"
              required
              min="30"
              max="200"
            >
          </div>
        </div>

        <div>
            <label class="block text-xs font-semibold text-slate-500 uppercase mb-2">Pulso (LPM)</label>
            <input 
              type="number" 
              [(ngModel)]="pulse" 
              name="pulse" 
              class="w-full text-lg p-3 bg-slate-50 border-slate-200 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none text-slate-800" 
              placeholder="70"
            >
        </div>

        <div>
            <label class="block text-xs font-semibold text-slate-500 uppercase mb-2">Notas (Opcional)</label>
            <textarea 
              [(ngModel)]="note" 
              name="note" 
              rows="2"
              class="w-full text-base p-3 bg-slate-50 border-slate-200 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none text-slate-800" 
              placeholder="Ej: Después de comer..."
            ></textarea>
        </div>

        <button 
          type="submit" 
          [disabled]="!isValid()"
          class="w-full py-4 bg-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-teal-600/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none"
        >
          {{ readingToEdit() ? 'Guardar Cambios' : 'Registrar Toma' }}
        </button>
      </form>
    </div>
  `
})
export class AddReadingComponent {
  bpService = inject(BpService);
  readingToEdit = input<BpReading | null>(null);
  onSaved = output<void>();

  systolic: number | null = null;
  diastolic: number | null = null;
  pulse: number | null = null;
  note: string = '';
  datetime: string = this.getCurrentDateTimeLocal();

  constructor() {
    effect(() => {
        const toEdit = this.readingToEdit();
        if (toEdit) {
            this.systolic = toEdit.systolic;
            this.diastolic = toEdit.diastolic;
            this.pulse = toEdit.pulse;
            this.note = toEdit.note || '';
            const d = new Date(toEdit.timestamp);
            this.datetime = this.formatDateForInput(d);
        } else {
            this.resetForm();
        }
    });
  }

  private formatDateForInput(d: Date): string {
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  getCurrentDateTimeLocal(): string {
    return this.formatDateForInput(new Date());
  }

  resetForm() {
    this.systolic = null;
    this.diastolic = null;
    this.pulse = null;
    this.note = '';
    this.datetime = this.getCurrentDateTimeLocal();
  }

  isValid(): boolean {
    return !!this.systolic && !!this.diastolic && this.systolic > 0 && this.diastolic > 0 && !!this.datetime;
  }

  submit() {
    if (this.isValid()) {
      const timestamp = new Date(this.datetime).getTime();
      const readingData = {
        systolic: this.systolic!,
        diastolic: this.diastolic!,
        pulse: this.pulse || 0,
        note: this.note,
        timestamp: timestamp
      };

      const existing = this.readingToEdit();
      if (existing) {
          this.bpService.updateReading({ ...readingData, id: existing.id });
      } else {
          this.bpService.addReading(readingData);
      }
      
      this.resetForm();
      this.onSaved.emit();
    }
  }
}
