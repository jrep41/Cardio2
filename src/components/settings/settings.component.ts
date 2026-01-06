
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BpService } from '../../services/bp.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6 pb-10">
      
      <!-- Información de Privacidad -->
      <div class="bg-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-teal-200">
        <h3 class="font-bold text-lg mb-2 flex items-center">
            <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Tus datos son privados
        </h3>
        <p class="text-teal-50 text-xs leading-relaxed opacity-90">
            CardioLog almacena toda la información exclusivamente en este dispositivo. No enviamos tus mediciones a ningún servidor externo, garantizando tu total privacidad.
        </p>
      </div>

      <!-- Exportación e Instalación -->
      <div class="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center">
            <svg class="h-5 w-5 mr-2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Gestión de Datos
        </h3>
        <div class="space-y-3">
            <button (click)="downloadCsv()" class="w-full py-4 px-4 bg-slate-50 text-slate-700 font-bold rounded-2xl hover:bg-slate-100 transition flex items-center justify-center space-x-2 border border-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Exportar a Excel (CSV)</span>
            </button>

            <button (click)="downloadJson()" class="w-full py-4 px-4 bg-slate-50 text-slate-700 font-bold rounded-2xl hover:bg-slate-100 transition flex items-center justify-center space-x-2 border border-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Copia de Seguridad (.json)</span>
            </button>

            <label class="w-full cursor-pointer py-4 px-4 bg-slate-50 text-slate-700 font-bold rounded-2xl hover:bg-slate-100 transition flex items-center justify-center space-x-2 border border-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <span>Restaurar Copia</span>
                <input type="file" class="hidden" accept=".json" (change)="handleImport($event)">
            </label>
        </div>
      </div>

      @if (canInstall() && !isStandalone()) {
          <button (click)="installPwa()" class="w-full py-5 bg-indigo-600 text-white font-bold rounded-3xl shadow-xl shadow-indigo-200 flex items-center justify-center space-x-2 animate-pulse">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M12 9v5m-9-6h18a2 2 0 012 2v10a2 2 0 01-2 2H3a2 2 0 01-2-2V5a2 2 0 012-2z" />
            </svg>
            <span>Instalar App en el móvil</span>
          </button>
      }

      <div class="text-center space-y-2">
          <p class="text-[10px] text-slate-400 uppercase tracking-widest font-medium">
            CardioLog v2.0.0 • 100% Local & Privado
          </p>
          <p class="text-[9px] text-slate-300">
            Diseñado para un control de salud seguro
          </p>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  bpService = inject(BpService);
  deferredPrompt: any = null;
  canInstall = signal(false);
  isStandalone = signal(false);

  ngOnInit() {
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true) {
        this.isStandalone.set(true);
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.canInstall.set(true);
    });
  }

  async installPwa() {
    if (!this.deferredPrompt) return;
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    this.canInstall.set(false);
  }

  downloadCsv() {
    const csvData = this.bpService.exportToCsv();
    this.triggerDownload(csvData, `cardiolog_datos_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  }

  downloadJson() {
    const jsonData = this.bpService.exportToJson();
    this.triggerDownload(jsonData, `cardiolog_backup_${new Date().toISOString().split('T')[0]}.json`, 'application/json');
  }

  handleImport(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (this.bpService.importFromJson(content)) {
          alert('¡Datos restaurados con éxito!');
      } else {
          alert('Error: El archivo no parece ser una copia válida de CardioLog.');
      }
    };
    reader.readAsText(input.files[0]);
  }

  private triggerDownload(content: string, filename: string, type: string) {
    const blob = new Blob([content], { type: type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
