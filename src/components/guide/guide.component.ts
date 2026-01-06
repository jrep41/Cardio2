
import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Section {
  title: string;
  text: string;
}

interface CollectiveGuide {
  id: string;
  title: string;
  icon: string;
  color: string;
  accent: string;
  sections: Section[];
}

@Component({
  selector: 'app-guide',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 pb-24">
      <!-- Search & Title -->
      <div class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <h2 class="text-2xl font-bold text-slate-800 mb-4">Documento de Salud</h2>
        <div class="relative">
            <input 
              type="text" 
              [(ngModel)]="searchQuery" 
              placeholder="Buscar consejo o colectivo..."
              class="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
            >
            <svg class="h-5 w-5 text-slate-400 absolute left-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
        </div>
      </div>

      <!-- Colectivos Tabs -->
      <div class="flex space-x-3 overflow-x-auto px-1 pb-2 scrollbar-hide">
        @for (guide of guides; track guide.id) {
          <button 
            (click)="activeId.set(guide.id)"
            [class]="'flex-none px-6 py-3 rounded-2xl text-xs font-bold transition-all transform active:scale-95 ' + 
                     (activeId() === guide.id ? guide.color + ' text-white shadow-lg shadow-' + guide.accent + '/20' : 'bg-white text-slate-500 border border-slate-100')"
          >
            <span class="mr-2">{{ guide.icon }}</span>
            {{ guide.title }}
          </button>
        }
      </div>

      <!-- Document Content -->
      @if (activeGuide(); as guide) {
        <div class="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden animate-fade-in">
          <!-- Guide Header -->
          <div [class]="guide.color + ' p-8 text-white relative overflow-hidden'">
             <div class="relative z-10">
                <span class="inline-block px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">Manual Interactivo</span>
                <h3 class="text-3xl font-bold mb-1">{{ guide.title }}</h3>
                <p class="text-white/80 text-sm">Información esencial adaptada a tu perfil.</p>
             </div>
             <!-- Decorative icon in background -->
             <span class="absolute -right-4 -bottom-4 text-9xl opacity-10 rotate-12">{{ guide.icon }}</span>
          </div>

          <!-- Sections -->
          <div class="p-6 space-y-4">
            @for (section of filteredSections(); track section.title) {
                <div class="group">
                    <button 
                      (click)="toggleSection(section.title)"
                      class="w-full flex items-center justify-between py-4 border-b border-slate-50 text-left"
                    >
                        <h4 class="font-bold text-slate-700 group-hover:text-teal-600 transition-colors">{{ section.title }}</h4>
                        <svg 
                          [class.rotate-180]="expandedSections().has(section.title)"
                          class="h-5 w-5 text-slate-300 transition-transform duration-300" 
                          fill="none" viewBox="0 0 24 24" stroke="currentColor"
                        >
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    
                    @if (expandedSections().has(section.title)) {
                        <div class="py-4 text-sm text-slate-600 leading-relaxed animate-fade-in">
                            {{ section.text }}
                        </div>
                    }
                </div>
            } @empty {
                <div class="py-20 text-center text-slate-400">
                    <p>No se encontraron secciones para "{{ searchQuery() }}"</p>
                </div>
            }
          </div>

          <!-- Footer Action -->
          <div class="bg-slate-50 p-6 border-t border-slate-100">
             <div class="flex items-center space-x-3 text-orange-600 bg-orange-50 p-4 rounded-2xl">
                 <svg class="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
                 <p class="text-xs font-medium leading-tight">Este documento es informativo. Ante cualquier valor fuera de lo común, contacte con su médico.</p>
             </div>
          </div>
        </div>
      }
    </div>
  `
})
export class GuideComponent {
  activeId = signal('elderly');
  searchQuery = signal('');
  expandedSections = signal<Set<string>>(new Set(['Protocolo de Medición']));

  guides: CollectiveGuide[] = [
    {
      id: 'elderly',
      title: 'Personas Mayores',
      icon: '👵',
      color: 'bg-indigo-600',
      accent: 'indigo-500',
      sections: [
        { title: 'Protocolo de Medición', text: 'Realiza la medición siempre sentado, con la espalda apoyada y tras 5 minutos de reposo absoluto. Es vital evitar hablar o cruzar las piernas.' },
        { title: 'Rangos de Referencia', text: 'En adultos mayores, se considera aceptable una sistólica de hasta 140 mmHg, pero lo ideal es mantenerse por debajo de 135/85 en casa.' },
        { title: 'Hidratación y Tensión', text: 'La deshidratación puede provocar bajadas bruscas de tensión al levantarse (hipotensión ortostática). Bebe agua a pequeños sorbos durante todo el día.' },
        { title: 'Actividad Recomendada', text: 'Paseos diarios a ritmo constante mejoran la flexibilidad de las arterias y ayudan a controlar la tensión de forma natural.' }
      ]
    },
    {
      id: 'athletes',
      title: 'Deportistas',
      icon: '🏃',
      color: 'bg-orange-600',
      accent: 'orange-500',
      sections: [
        { title: 'Recuperación Cardíaca', text: 'Vigila cómo descienden tus pulsaciones tras el esfuerzo. Una recuperación rápida es signo de buena salud cardiovascular.' },
        { title: 'Momento de Medición', text: 'Nunca tomes la tensión justo después de entrenar. Espera al menos 60 minutos para que el sistema simpático se estabilice.' },
        { title: 'Suplementación y Sal', text: 'Los deportistas pierden electrolitos. Si tu tensión es baja, asegúrate de reponer sodio, potasio y magnesio tras sudar intensamente.' },
        { title: 'Bradicardia del Atleta', text: 'Es normal tener menos de 50 pulsaciones en reposo si entrenas habitualmente, pero asegúrate de que tu tensión sistólica sea estable.' }
      ]
    },
    {
      id: 'youth',
      title: 'Jóvenes y Adultos',
      icon: '📱',
      color: 'bg-teal-600',
      accent: 'teal-500',
      sections: [
        { title: 'Impacto del Estrés', text: 'El cortisol elevado por estrés laboral puede subir la tensión de forma silenciosa. Dedica 5 minutos al día a la respiración consciente.' },
        { title: 'Cafeína y Estimulantes', text: 'El consumo excesivo de café o bebidas energéticas puede provocar picos tensionales y arritmias leves. Modera su uso.' },
        { title: 'Dieta DASH', text: 'Prioriza frutas, verduras y granos enteros. Reducir los ultraprocesados es la forma más eficaz de prevenir la hipertensión futura.' },
        { title: 'Calidad del Sueño', text: 'Dormir menos de 6 horas se asocia con un mayor riesgo de hipertensión arterial crónica.' }
      ]
    },
    {
      id: 'pregnancy',
      title: 'Embarazadas',
      icon: '🤰',
      color: 'bg-rose-600',
      accent: 'rose-500',
      sections: [
        { title: 'Vigilancia de Preeclampsia', text: 'Cualquier valor por encima de 140/90 debe comunicarse inmediatamente a su ginecólogo o matrona.' },
        { title: 'Síntomas de Alarma', text: 'Si nota visión borrosa, pitidos en los oídos (acúfenos) o dolor intenso en la boca del estómago, busque atención médica de urgencia.' },
        { title: 'Postura de Descanso', text: 'Dormir sobre el lado izquierdo evita que el útero presione la vena cava, mejorando la circulación y regulando la tensión.' },
        { title: 'Control de Peso', text: 'Un aumento excesivo de peso en poco tiempo puede ser señal de retención de líquidos vinculada a la tensión alta.' }
      ]
    }
  ];

  activeGuide = computed(() => this.guides.find(g => g.id === this.activeId()));

  filteredSections = computed(() => {
    const guide = this.activeGuide();
    if (!guide) return [];
    const query = this.searchQuery().toLowerCase();
    if (!query) return guide.sections;
    return guide.sections.filter(s => 
      s.title.toLowerCase().includes(query) || 
      s.text.toLowerCase().includes(query)
    );
  });

  toggleSection(title: string) {
    this.expandedSections.update(prev => {
        const next = new Set(prev);
        if (next.has(title)) next.delete(title);
        else next.add(title);
        return next;
    });
  }
}
