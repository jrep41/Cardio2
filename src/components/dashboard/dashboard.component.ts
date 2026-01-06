
import { Component, ElementRef, ViewChild, effect, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BpService } from '../../services/bp.service';
import * as d3 from 'd3';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Stats Cards -->
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <p class="text-xs text-slate-500 uppercase font-semibold">Promedio SYS</p>
          <p class="text-2xl font-bold text-slate-800">{{ avgSys() }} <span class="text-xs font-normal text-slate-400">mmHg</span></p>
        </div>
        <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <p class="text-xs text-slate-500 uppercase font-semibold">Promedio DIA</p>
          <p class="text-2xl font-bold text-slate-800">{{ avgDia() }} <span class="text-xs font-normal text-slate-400">mmHg</span></p>
        </div>
      </div>

      <!-- Chart -->
      <div class="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <h3 class="text-sm font-semibold text-slate-700 mb-4">Tendencia (Últimos 14 días)</h3>
        @if (bpService.readings().length > 0) {
            <div #chartContainer class="w-full h-48"></div>
        } @else {
            <div class="h-48 flex items-center justify-center text-slate-400 text-sm bg-slate-50 rounded-lg">
                Sin datos suficientes
            </div>
        }
      </div>

      <!-- Recent List Preview -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="p-4 border-b border-slate-50 flex justify-between items-center">
            <h3 class="text-sm font-semibold text-slate-700">Recientes</h3>
            <span class="text-xs text-slate-400">{{ bpService.readings().length }} total</span>
        </div>
        <ul>
          @for (reading of bpService.recentReadings().slice(0, 5); track reading.id) {
            <li class="p-4 border-b border-slate-50 last:border-0 flex justify-between items-center">
              <div>
                <div class="flex items-baseline space-x-2">
                    <span class="font-bold text-slate-800 text-lg">{{ reading.systolic }}/{{ reading.diastolic }}</span>
                    <span class="text-xs text-slate-400 font-medium">Pulso: {{ reading.pulse }}</span>
                </div>
                <div class="text-xs text-slate-400 mt-1">
                  {{ reading.timestamp | date:'MMM d, h:mm a' }}
                </div>
              </div>
              <div [class]="getCategoryColor(reading.systolic, reading.diastolic) + ' w-3 h-3 rounded-full'"></div>
            </li>
          } @empty {
            <li class="p-8 text-center text-slate-500 text-sm">
                No hay registros aún.
            </li>
          }
        </ul>
      </div>
    </div>
  `
})
export class DashboardComponent {
  bpService = inject(BpService);
  @ViewChild('chartContainer') chartContainer!: ElementRef;

  constructor() {
    effect(() => {
        const data = this.bpService.sortedReadings();
        if (data.length > 0 && this.chartContainer) {
            this.drawChart();
        }
    });
  }

  avgSys = computed(() => {
    const readings = this.bpService.readings();
    if (!readings.length) return 0;
    return Math.round(readings.reduce((acc, r) => acc + r.systolic, 0) / readings.length);
  });

  avgDia = computed(() => {
    const readings = this.bpService.readings();
    if (!readings.length) return 0;
    return Math.round(readings.reduce((acc, r) => acc + r.diastolic, 0) / readings.length);
  });

  getCategoryColor(sys: number, dia: number): string {
    if (sys > 140 || dia > 90) return 'bg-red-500';
    if (sys > 120 || dia > 80) return 'bg-yellow-500';
    return 'bg-emerald-500';
  }

  drawChart() {
    // Clear previous
    d3.select(this.chartContainer.nativeElement).selectAll('*').remove();

    const data = [...this.bpService.sortedReadings()].reverse(); // Oldest to newest for chart
    if (data.length === 0) return;

    const element = this.chartContainer.nativeElement;
    const margin = { top: 10, right: 10, bottom: 20, left: 25 };
    const width = element.offsetWidth - margin.left - margin.right;
    const height = element.offsetHeight - margin.top - margin.bottom;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Axis
    const x = d3.scaleTime()
      .domain(d3.extent(data, d => new Date(d.timestamp)) as [Date, Date])
      .range([0, width]);

    // Y Axis
    const y = d3.scaleLinear()
      .domain([40, d3.max(data, d => d.systolic) as number + 10])
      .range([height, 0]);

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d => d3.timeFormat('%d/%m')(d as Date)))
      .attr('color', '#94a3b8')
      .style('font-size', '10px');

    svg.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .attr('color', '#94a3b8')
      .style('font-size', '10px')
      .call(g => g.select('.domain').remove()) // Hide Y axis line
      .call(g => g.selectAll('.tick line').clone()
        .attr('x2', width)
        .attr('stroke-opacity', 0.1)); // Add grid lines

    // Lines
    const lineSys = d3.line<any>()
      .x(d => x(new Date(d.timestamp)))
      .y(d => y(d.systolic))
      .curve(d3.curveMonotoneX);

    const lineDia = d3.line<any>()
      .x(d => x(new Date(d.timestamp)))
      .y(d => y(d.diastolic))
      .curve(d3.curveMonotoneX);

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#0ea5e9') // Sky 500
      .attr('stroke-width', 2)
      .attr('d', lineSys);

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#6366f1') // Indigo 500
      .attr('stroke-width', 2)
      .attr('d', lineDia);
  }
}
