import { Component, inject } from '@angular/core';
import { TimerService } from './services/timer.service';
import { TimerMode } from './models/timer.model';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly timer = inject(TimerService);

  readonly intervals: { mode: TimerMode; label: string; time: number }[] = [
    { mode: 'pomodoro', label: '25', time: 25 },
    { mode: 'shortBreak', label: '5', time: 5 },
    { mode: 'longBreak', label: '15', time: 15 }
  ];

  getDots(): boolean[] {
    const total = this.timer.getTotalSessions();
    const completed = this.timer.sessionsCompleted();
    return Array.from({ length: total }, (_, i) => i < completed);
  }

  onIntervalClick(mode: TimerMode): void {
    if (this.timer.status() === 'idle' || this.timer.status() === 'completed') {
      this.timer.setMode(mode);
    }
  }

  onStartClick(): void {
    if (this.timer.status() === 'completed') {
      this.timer.reset();
    }
    this.timer.toggle();
  }

  onResetClick(): void {
    this.timer.reset();
  }

  onNotchClick(): void {
    this.timer.toggle();
  }

  onNotchDoubleClick(): void {
    this.timer.reset();
  }
}
