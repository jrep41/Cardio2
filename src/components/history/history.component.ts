
import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BpService, BpReading } from '../../services/bp.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6 pb-12">
      <div class="flex justify-between items-center px-2">
          <h2 class="text-2xl font-bold text-slate-800">Historial</h2>
          <span class="text-xs font-bold text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
              {{ bpService.readings().length }} registros
          </span>
      </div>

      <div class="space-y-3">
        @for (reading of bpService.sortedReadings(); track reading.id) {
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center animate-fade-in group">
            <!-- Color Indicator -->
            <div [class]="getCategoryColor(reading.systolic, reading.diastolic) + ' w-2 h-12 rounded-full mr-4 shrink-0'"></div>
            
            <div class="flex-grow">
              <div class="flex items-baseline space-x-2">
                <span class="text-xl font-black text-slate-800">{{ reading.systolic }}/{{ reading.diastolic }}</span>
                <span class="text-xs font-medium text-slate-400">mmHg</span>
              </div>
              <div class="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">
                {{ reading.timestamp | date:'EEEE, d MMM • HH:mm' }}
              </div>
              @if (reading.note) {
                <p class="text-[11px] text-slate-500 italic mt-1 line-clamp-1 border-l-2 border-slate-100 pl-2">
                  "{{ reading.note }}"
                </p>
              }
            </div>

            <div class="flex flex-col space-y-2 ml-2">
                <button 
                  (click)="onEdit.emit(reading)"
                  class="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                  title="Editar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button 
                  (click)="confirmDelete(reading.id)"
                  class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Eliminar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
            </div>
          </div>
        } @empty {
          <div class="py-20 text-center space-y-4">
              <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
              </div>
              <p class="text-slate-500 font-medium">No hay registros para mostrar</p>
          </div>
        }
      </div>
    </div>
  `
})
export class HistoryComponent {
  bpService = inject(BpService);
  onEdit = output<BpReading>();

  getCategoryColor(sys: number, dia: number): string {
    if (sys > 140 || dia > 90) return 'bg-rose-500';
    if (sys > 120 || dia > 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  }

  confirmDelete(id: string) {
    if (confirm('¿Estás seguro de que quieres eliminar esta toma? Esta acción no se puede deshacer.')) {
      this.bpService.deleteReading(id);
    }
  }
}
