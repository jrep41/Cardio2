
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AddReadingComponent } from './components/add-reading/add-reading.component';
import { GuideComponent } from './components/guide/guide.component';
import { SettingsComponent } from './components/settings/settings.component';
import { HistoryComponent } from './components/history/history.component';
import { BpService, BpReading } from './services/bp.service';

type View = 'dashboard' | 'history' | 'add' | 'guide' | 'settings';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DashboardComponent, AddReadingComponent, GuideComponent, SettingsComponent, HistoryComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  bpService = inject(BpService);
  currentView = signal<View>('dashboard');
  readingToEdit = signal<BpReading | null>(null);

  handleProfileClick() {
      this.currentView.set('settings');
  }

  navigate(view: View) {
      if (view !== 'add') {
          this.readingToEdit.set(null);
      }
      this.currentView.set(view);
  }

  startEdit(reading: BpReading) {
      this.readingToEdit.set(reading);
      this.currentView.set('add');
  }
}
