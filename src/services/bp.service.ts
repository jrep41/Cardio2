
import { Injectable, signal, computed, effect } from '@angular/core';
import { GoogleGenAI } from "@google/genai";

declare const process: any;

export interface BpReading {
  id: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  timestamp: number;
  note?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BpService {
  private readonly STORAGE_KEY = 'cardiolog_readings_v1';

  readings = signal<BpReading[]>([]);

  sortedReadings = computed(() => {
    return [...this.readings()].sort((a, b) => b.timestamp - a.timestamp);
  });

  recentReadings = computed(() => {
    return this.sortedReadings().slice(0, 50);
  });

  constructor() {
    this.loadLocalData();
    
    // Guardar local siempre que cambien los datos
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.readings()));
    });
  }

  private loadLocalData() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      try {
        this.readings.set(JSON.parse(data));
      } catch (e) { 
        console.error('Error loading local data', e); 
      }
    }
  }

  addReading(reading: Omit<BpReading, 'id'>) {
    const newReading: BpReading = { ...reading, id: crypto.randomUUID() };
    this.readings.update(prev => [newReading, ...prev]);
  }

  updateReading(updated: BpReading) {
    this.readings.update(prev => prev.map(r => r.id === updated.id ? updated : r));
  }

  deleteReading(id: string) {
    this.readings.update(prev => prev.filter(r => r.id !== id));
  }

  async analyzeReadings(): Promise<string> {
    const data = this.recentReadings();
    if (data.length === 0) {
      return "Para que pueda darte consejos personalizados, por favor registra primero algunas mediciones de tu presión arterial.";
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `
          Actúa como un asistente de salud cardiovascular experto y empático.
          Analiza los siguientes registros de presión arterial y pulso de un usuario y genera un informe interactivo y accesible en español (Markdown):

          Registros recientes:
          ${data.map(r => `- ${new Date(r.timestamp).toLocaleString()}: ${r.systolic}/${r.diastolic} mmHg, Pulso: ${r.pulse} (Notas: ${r.note || 'ninguna'})`).join('\n')}

          El informe debe incluir:
          1. ### Estado General: Un resumen sencillo de cómo se ven los valores actuales.
          2. ### Consejos Personalizados: 3 acciones concretas y accesibles para mejorar la salud hoy mismo.
          3. ### Enfoque por Perfil: Menciona brevemente cómo influye el perfil (adulto mayor, deportista, etc.) invitando al usuario a consultar la pestaña de "Guía" para más detalles específicos.
          4. ### Nota de Seguridad: Un aviso claro de que esto NO sustituye a un profesional médico.
        `,
      });

      return response.text || "No se pudo generar el análisis en este momento.";
    } catch (error) {
      console.error('Gemini Analysis Error:', error);
      return "Hubo un problema al conectar con el servicio de análisis inteligente. Por favor, inténtalo de nuevo más tarde.";
    }
  }

  exportToCsv(): string {
    const headers = ['ID', 'Fecha', 'Hora', 'Sistolica', 'Diastolica', 'Pulso', 'Notas'];
    const rows = this.sortedReadings().map(r => {
        const d = new Date(r.timestamp);
        return [
          r.id, 
          d.toLocaleDateString(), 
          d.toLocaleTimeString(), 
          r.systolic, 
          r.diastolic, 
          r.pulse, 
          `"${(r.note || '').replace(/"/g, '""')}"`
        ].join(',');
    });
    return '\uFEFF' + [headers.join(','), ...rows].join('\n');
  }

  exportToJson(): string {
    return JSON.stringify(this.readings(), null, 2);
  }

  importFromJson(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data)) { 
        this.readings.set(data); 
        return true; 
      }
    } catch (e) {
      console.error('Error importing data', e);
    }
    return false;
  }
}
