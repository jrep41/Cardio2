
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BpService } from '../../services/bp.service';
import { MarkdownPipe } from '../../services/markdown.pipe';

@Component({
  selector: 'app-advisor',
  standalone: true,
  imports: [CommonModule, MarkdownPipe],
  template: `
    <div class="space-y-6">
      <div class="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-500/20">
        <h2 class="text-2xl font-bold mb-2">Análisis Inteligente</h2>
        <p class="text-indigo-100 mb-6 text-sm leading-relaxed">
          Utiliza la inteligencia artificial de Gemini para analizar tus tendencias recientes y recibir consejos personalizados.
        </p>
        
        <button 
          (click)="analyze()" 
          [disabled]="isLoading()"
          class="w-full bg-white text-indigo-600 font-bold py-3 px-4 rounded-xl shadow-sm active:bg-indigo-50 transition-colors flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          @if (isLoading()) {
            <svg class="animate-spin h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Analizando...</span>
          } @else {
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd" />
            </svg>
            <span>Generar Informe</span>
          }
        </button>
      </div>

      @if (analysisResult()) {
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 prose prose-slate max-w-none prose-p:text-sm prose-headings:text-slate-800 prose-strong:text-slate-900">
           <div [innerHTML]="analysisResult() | markdown"></div>
           <p class="text-xs text-slate-400 mt-4 border-t pt-4 italic">
             Nota: Este análisis es generado por IA y no sustituye el consejo médico profesional.
           </p>
        </div>
      }
    </div>
  `
})
export class AdvisorComponent {
  bpService = inject(BpService);
  isLoading = signal(false);
  analysisResult = signal<string | null>(null);

  async analyze() {
    this.isLoading.set(true);
    try {
      const result = await this.bpService.analyzeReadings();
      this.analysisResult.set(result);
    } finally {
      this.isLoading.set(false);
    }
  }
}
