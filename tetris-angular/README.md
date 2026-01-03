# Tetris - Angular

Juego Tetris desarrollado con Angular, Canvas API nativo y RxJS.

## 🎮 Características

- ✅ Implementación completa del juego Tetris
- ✅ Canvas API nativo para renderizado
- ✅ RxJS para manejo de estado reactivo
- ✅ Sistema de puntuación y niveles
- ✅ Vista previa de la siguiente pieza
- ✅ Controles de teclado intuitivos
- ✅ Diseño responsive y moderno

## 🚀 Instalación

1. Instala las dependencias:
```bash
npm install
```

2. Inicia el servidor de desarrollo:
```bash
npm start
```

3. Abre tu navegador en `http://localhost:4200`

## 🎯 Controles

- **← →** Mover pieza izquierda/derecha
- **↓** Bajar pieza más rápido
- **↑** Rotar pieza
- **Espacio** Caer instantáneamente
- **P** Pausar/Continuar
- **R** Reiniciar juego

## 📁 Estructura del Proyecto

```
tetris-angular/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── tetris.models.ts      # Modelos e interfaces
│   │   ├── services/
│   │   │   └── tetris.service.ts     # Lógica del juego con RxJS
│   │   ├── app.component.ts          # Componente principal
│   │   ├── app.component.html         # Template
│   │   └── app.component.css          # Estilos
│   ├── styles.css                     # Estilos globales
│   ├── index.html                     # HTML principal
│   └── main.ts                        # Punto de entrada
├── angular.json                       # Configuración Angular
├── package.json                       # Dependencias
└── tsconfig.json                      # Configuración TypeScript
```

## 🛠️ Tecnologías Utilizadas

- **Angular 17**: Framework principal
- **Canvas API**: Renderizado del juego
- **RxJS**: Manejo de estado reactivo y eventos
- **TypeScript**: Tipado estático
- **CSS3**: Estilos y animaciones

## 📝 Notas de Desarrollo

Este proyecto utiliza:
- **Canvas API nativo** para el renderizado, sin dependencias de librerías de juegos
- **RxJS BehaviorSubject** para el manejo reactivo del estado del juego
- **Observables** para el game loop y eventos del teclado
- Arquitectura modular con servicios y modelos separados

## 🎨 Personalización

Puedes personalizar:
- Colores de las piezas en `tetris.models.ts`
- Velocidad del juego en `tetris.service.ts`
- Tamaño del tablero en `tetris.models.ts` (BOARD_WIDTH, BOARD_HEIGHT, CELL_SIZE)
- Estilos en `app.component.css`

## 📄 Licencia

Este proyecto es parte del curso AI4Devs.

