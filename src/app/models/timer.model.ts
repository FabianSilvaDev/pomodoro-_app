export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  timeRemaining: number;
  sessionsCompleted: number;
}

export interface TimerConfig {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
}
