import { Injectable, signal, computed } from '@angular/core';
import { TimerMode, TimerStatus, TimerConfig } from '../models/timer.model';

@Injectable({
  providedIn: 'root'
})
export class TimerService {
  private config: TimerConfig = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  private intervalId: ReturnType<typeof setInterval> | null = null;

  readonly mode = signal<TimerMode>('pomodoro');
  readonly status = signal<TimerStatus>('idle');
  readonly timeRemaining = signal<number>(this.config.pomodoro);
  readonly sessionsCompleted = signal<number>(0);

  readonly modeLabel = computed(() => {
    switch (this.mode()) {
      case 'pomodoro': return 'Pomodoro';
      case 'shortBreak': return 'Short Break';
      case 'longBreak': return 'Long Break';
    }
  });

  readonly formattedTime = computed(() => {
    const minutes = Math.floor(this.timeRemaining() / 60);
    const seconds = this.timeRemaining() % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  });

  readonly progress = computed(() => {
    const total = this.getTotalTime(this.mode());
    return ((total - this.timeRemaining()) / total) * 100;
  });

  readonly accentColor = computed(() => {
    switch (this.mode()) {
      case 'pomodoro': return 'var(--accent-red)';
      case 'shortBreak': return 'var(--accent-orange)';
      case 'longBreak': return 'var(--accent-green)';
    }
  });

  private getTotalTime(mode: TimerMode): number {
    switch (mode) {
      case 'pomodoro': return this.config.pomodoro;
      case 'shortBreak': return this.config.shortBreak;
      case 'longBreak': return this.config.longBreak;
    }
  }

  setMode(newMode: TimerMode): void {
    if (this.status() === 'running') {
      return;
    }
    this.mode.set(newMode);
    this.timeRemaining.set(this.getTotalTime(newMode));
    this.status.set('idle');
  }

  private saveState(): void {
    try {
      const state = {
        status: this.status(),
        formattedTime: this.formattedTime(),
        modeLabel: this.modeLabel()
      };
      localStorage.setItem('timerState', JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save timer state');
    }
  }

  start(): void {
    if (this.status() === 'running') return;

    this.status.set('running');
    this.saveState();

    this.intervalId = setInterval(() => {
      const current = this.timeRemaining();
      if (current <= 0) {
        this.complete();
      } else {
        this.timeRemaining.set(current - 1);
        this.saveState();
      }
    }, 1000);
  }

  pause(): void {
    if (this.status() !== 'running') return;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status.set('paused');
    this.saveState();
  }

  reset(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.timeRemaining.set(this.getTotalTime(this.mode()));
    this.status.set('idle');
    this.saveState();
  }

  toggle(): void {
    if (this.status() === 'running') {
      this.pause();
    } else {
      this.start();
    }
  }

  private complete(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.mode() === 'pomodoro') {
      this.sessionsCompleted.update(s => s + 1);
    }

    this.status.set('completed');
    this.timeRemaining.set(0);
    this.saveState();
    this.playNotificationSound();
  }

  private playNotificationSound(): void {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // First beep - higher pitch
      this.playBeep(audioContext, 800, 0.3, 0);
      // Second beep - slightly lower
      this.playBeep(audioContext, 600, 0.3, 0.4);

      // Close context after sounds finish
      setTimeout(() => audioContext.close(), 1000);
    } catch (e) {
      console.warn('Audio notification failed:', e);
    }

    // Show native notification (works even when app is minimized)
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      (window as any).electronAPI.showNotification(
        'Pomodoro Timer',
        `${this.modeLabel()} completado!`
      );
    }
  }

  private playBeep(audioContext: AudioContext, frequency: number, duration: number, startTime: number): void {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);

    oscillator.start(audioContext.currentTime + startTime);
    oscillator.stop(audioContext.currentTime + startTime + duration);
  }

  skip(): void {
    this.reset();
  }

  getTotalSessions(): number {
    return 4;
  }
}
