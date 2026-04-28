import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { TimerService } from './services/timer.service';
import { TimerMode } from './models/timer.model';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  readonly timer = inject(TimerService);
  private stateInterval: ReturnType<typeof setInterval> | null = null;

  readonly intervals: { mode: TimerMode; label: string; time: number }[] = [
    { mode: 'pomodoro', label: '25', time: 25 },
    { mode: 'shortBreak', label: '5', time: 5 },
    { mode: 'longBreak', label: '15', time: 15 }
  ];

  ngOnInit() {
    // Listen for actions from notch window via IPC
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      (window as any).electronAPI.onNotchAction((action: string) => {
        console.log('Notch action received in app:', action);
        if (action === 'start' || action === 'toggle') {
          if (this.timer.status() === 'completed') {
            this.timer.reset();
          }
          this.timer.start();
        } else if (action === 'pause') {
          this.timer.pause();
        }
      });

      // Send timer state when requested
      (window as any).electronAPI.onRequestTimerState(() => {
        this.sendTimerState();
      });
    }
  }

  ngOnDestroy() {
    if (this.stateInterval) {
      clearInterval(this.stateInterval);
    }
  }

  private sendTimerState() {
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      const state = {
        status: this.timer.status(),
        formattedTime: this.timer.formattedTime(),
        modeLabel: this.timer.modeLabel()
      };
      (window as any).electronAPI.sendTimerState(state);
    }
  }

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
