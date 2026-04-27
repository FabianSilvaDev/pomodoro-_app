# Pomodoro Time - Especificación

## 1. Proyecto y Vision

**Pomodoro Time** es una aplicación de escritorio minimalista para gestión del tiempo basada en la técnica Pomodoro. Diseñada con una estética inspirada en iOS, featuring un notch distintivo en la parte superior que serve como centro de control. La experiencia es fluida, moderna y refocusing.

## 2. Design Language

### Aesthetic Direction
Minimalismo iOS moderno - superficies suaves, glassmorphism sutil, sombras suaves y transiciones fluidas. Inspirado en iOS 17 y macOS Sonoma.

### Color Palette
```
--bg-primary: #0D0D0F          // Fondo principal oscuro
--bg-secondary: #1C1C1E        // Superficie secundaria
--bg-tertiary: #2C2C2E         // Elementos elevados
--accent-red: #FF6B6B          // Pomodoro activo (rojo coral)
--accent-orange: #FFB347        // Break corto (naranja)
--accent-green: #77DD77        // Break largo (verde menta)
--text-primary: #FFFFFF        // Texto principal
--text-secondary: #8E8E93      // Texto secundario
--notch-bg: rgba(28, 28, 30, 0.85)  // Fondo del notch glass
```

### Typography
- **Display**: SF Pro Display (system-ui fallback) - timer principal
- **Body**: SF Pro Text (system-ui fallback) - controles y labels
- **Mono**: SF Mono para números del timer

### Spatial System
- Base unit: 8px
- Border radius notch: 20px (estilo iOS Dynamic Island)
- Timer: centrado vertical con spacing generoso
- Controles: espaciado 16px entre elementos

### Motion Philosophy
- **Transiciones**: 300ms ease-out para cambios de estado
- **Timer ring**: stroke-dashoffset animation continua, suave
- **Notch**: transform scale con bounce sutil en interacciones
- **Botones**: scale(0.95) en press, 150ms
- **Page transitions**: fade + subtle slide, 250ms

## 3. Layout y Estructura

### Ventana Principal (800x600px, responsive)
```
┌─────────────────────────────────────┐
│  ┌─────────────────────────────┐    │  ← Notch/Dynamic Island
│  │  ● ● ●           ⚙️  🔋  10:30│    │     (controles del sistema)
│  └─────────────────────────────┘    │
│                                     │
│           ┌───────────────┐         │
│           │               │         │
│           │    25:00      │         │  ← Timer Circle
│           │               │         │     (anillo animado)
│           └───────────────┘         │
│                                     │
│         ┌─────────────────┐         │
│         │  🍅  15  ⏸️  5  │         │  ← Interval selector
│         └─────────────────┘         │
│                                     │
│            [ INICIAR ]              │  ← Primary button
│                                     │
│         Sessions: 4    ●●●○         │  ← Progress indicator
└─────────────────────────────────────┘
```

### Notch/Dynamic Island
- Posición: centrado en la parte superior, 120px × 36px
- Contenido: indicadores de estado (timer activo, modo actual)
- Animación: expande sutilmente cuando el timer está corriendo
- Click: toggle play/pause

### Responsive
- Min: 400x500px
- Timer escala proporcionalmente
- Controles se reorganizan en pantallas pequeñas

## 4. Features e Interacciones

### Timer Principal
- **Display**: MM:SS formato grande, fuente mono
- **Ring**: SVG circle con stroke animado (progreso)
- **Color del ring**: cambia según el modo activo
- **Hover**: ring glow sutil

### Selector de Intervalos
- **Opciones**: 25 min (Pomodoro), 15 min (Break largo), 5 min (Break corto)
- **UI**: pills horizontales con icono + tiempo
- **Selected**: background accent + texto blanco
- **Hover**: bg-tertiary
- **Click**: selecciona intervalo, resetea timer

### Controles
- **INICIAR/PAUSAR**: botón primario grande
- **RESET**: botón secundario (aparece después de iniciar)
- **Skip**: botón terciario para saltar al siguiente intervalo

### Notch/Dynamic Island
- **Display**: muestra timer corrido cuando está activo
- **Click en notch**: play/pause toggle
- **Double click**: reset timer
- **Hover**: glow sutil

### Notificaciones
- **Al completar**: notificación del sistema
- **Sonido**: beep suave opcional (deshabilitado por defecto)

### Estados del Timer
1. **Idle**: timer detenido, mostrando tiempo seleccionado
2. **Running**: countdown activo, ring animado
3. **Paused**: timer detenido, ring estático con opacidad reducida
4. **Completed**: vibración visual, prompt para siguiente sesión

### Edge Cases
- Si el usuario cambia de intervalo mientras corre: confirmar con modal
- Minimizar a bandeja del sistema: sigue corriendo en background
- Cerrar ventana: pregunta si desea salir o minimizar

## 5. Component Inventory

### TimerCircle
- SVG circle 280px diameter
- Stroke width: 12px
- Background: bg-tertiary con 10% opacity
- Progress stroke: accent color del modo actual
- Animated stroke-dashoffset
- Center: tiempo restante en grande

### IntervalPill
- Height: 44px
- Padding: 12px 20px
- Border-radius: 22px
- States:
  - Default: bg-secondary, text-secondary
  - Hover: bg-tertiary
  - Selected: accent color bg, white text
  - Pressed: scale 0.95

### PrimaryButton
- Width: 200px, Height: 56px
- Border-radius: 28px
- Background: accent color actual
- Text: white, 18px semibold
- Press: scale 0.96, darker shade
- Disabled: 50% opacity

### Notch
- Width: 140px, Height: 38px
- Border-radius: 20px
- Background: glassmorphism (blur 20px, bg semi-transparente)
- Border: 1px rgba(255,255,255,0.1)
- Contains: status indicators + time (si está corriendo)

### ProgressDots
- 4 dots representando sesiones
- Filled: accent color
- Empty: bg-tertiary
- Size: 10px, spacing 8px

## 6. Technical Approach

### Stack
- **Framework**: Angular 17+ (standalone components)
- **Desktop**: Electron (single window)
- **Styling**: SCSS con CSS custom properties
- **State**: Angular Signals para reactivity
- **Build**: electron-builder para packaging

### Architecture
```
src/
├── app/
│   ├── app.component.ts          # Root component
│   ├── app.component.html
│   ├── app.component.scss
│   ├── app.config.ts
│   ├── components/
│   │   ├── timer-circle/        # Timer SVG ring
│   │   ├── interval-selector/   # Mode pills
│   │   ├── notch/                # Dynamic island
│   │   ├── control-button/      # Buttons
│   │   └── progress-dots/        # Session indicator
│   ├── services/
│   │   ├── timer.service.ts      # Timer logic
│   │   └── notification.service.ts
│   └── models/
│       └── timer.model.ts
├── assets/
│   └── sounds/                  # Notification sounds
├── styles/
│   └── _variables.scss
└── main.ts
```

### Timer Logic
- usa `setInterval` con 1s precisión
- Angular signals para estado reactivo
- Pause/resume preserva el tiempo restante
- Reset restaura al valor del intervalo seleccionado

### Electron Config
- Frameless window: false (usa frame nativo)
- Window size: 800x600 (min 400x500)
- Resizable: true
- Background color: #0D0D0F
