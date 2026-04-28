# Pomodoro Time

A Minimalist Pomodoro Timer Desktop App built with Angular and Electron.

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (which includes npm)

### Setup

1. Clone the repository or download the source code:
   ```bash
   git clone <repository-url>
   cd pomodoro-app
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

## Development

To start the application in development mode (starts the Angular build and launches Electron):

```bash
npm run electron:dev
```

## Building for Production

To build the executable for your operating system:

```bash
npm run electron:build
```

The compiled setup files and binaries will be available in the `release/` directory.

## Features

- Minimalist design
- Built-in "Notch" style window
- Built with modern web technologies: Angular 21, Electron, and TypeScript.
