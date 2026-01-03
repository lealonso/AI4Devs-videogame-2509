# Prompts Utilizados para el Desarrollo del Juego Tetris

Este documento contiene todos los prompts que se utilizaron durante el desarrollo del videojuego Tetris con Angular.

## Prompt 1: Solicitud Inicial del Proyecto

**Prompt:**
```
Quiero crear un videojuego tipo tetris, debe ser con tecnologia web usando Angular como framework de desarollo. Que librerias me recomiendas usar?
```

**Resultado:** Se proporcionaron recomendaciones de librerías (Canvas API nativo, Phaser, PixiJS) y se recomendó usar Canvas API nativo + RxJS.

---

## Prompt 2: Estructura del Proyecto

**Prompt:**
```
Quiero que prepares la estructura del proyecto Angular con Canvas API natio y RxJS.
```

**Resultado:** Se creó la estructura completa del proyecto Angular con:
- Configuración de Angular (package.json, angular.json, tsconfig.json)
- Componente principal del juego
- Servicio de lógica del juego con RxJS
- Modelos e interfaces para piezas y tablero
- Estilos CSS
- Sistema completo de Tetris

**Características implementadas:**
- Canvas API nativo para renderizado
- RxJS para manejo de estado reactivo
- Game loop con intervalos ajustables
- Sistema de puntuación y niveles
- Vista previa de la siguiente pieza
- Controles de teclado completos
- Pausa/Reanudar
- Detección de Game Over

---

## Prompt 3: Funcionalidades Adicionales

**Prompt:**
```
-Annade un estado de inicio de juego, que no sea automatico.
-Annade tambien un menu de configuracion donde se pueda registrar el nombre del jugar en el momento de perder para establecer un ranking
-Annade la posibilidad de ver el ranking de jugadores con su respectiva puntuacion, registrar solamente los 10 primeros
-Annadir la posibilidad de visualizar o no el sistema regillas para que sea mas "complicado" el juego
```

**Resultado:** Se implementaron las siguientes funcionalidades:

1. **Estado de inicio de juego:**
   - Pantalla de inicio que aparece antes de comenzar
   - El juego no inicia automáticamente
   - Estado `isStarted` en el modelo de juego

2. **Menú de configuración:**
   - Panel de configuración accesible desde el header
   - Opción para mostrar/ocultar regillas (grid)
   - La configuración se mantiene al reiniciar el juego

3. **Registro de nombre al perder:**
   - Modal que aparece al perder para ingresar el nombre
   - Opciones para guardar la puntuación u omitir
   - El nombre se guarda en el ranking con puntuación, nivel y líneas

4. **Ranking de jugadores (Top 10):**
   - Servicio `RankingService` que usa `localStorage` para persistencia
   - Tabla que muestra los 10 mejores jugadores
   - Información mostrada: posición, nombre, puntuación, nivel, líneas y fecha
   - Los top 3 tienen un estilo destacado
   - El ranking se ordena automáticamente por puntuación

5. **Toggle para mostrar/ocultar regillas:**
   - Opción en el menú de configuración
   - Al desactivar las regillas, el juego se vuelve más difícil
   - La preferencia se mantiene durante la sesión

---

## Prompt 4: Mejora de UX con Modales

**Prompt:**
```
-Las opciones de Ver Ranking y Configuracion deben ser modales, no aparecer encima del tablero
-Cuando se muestre el ranking o las configuraciones automaticamente se debe pausar el juego y cuando se oculten debe continuar automaticamente
-La opcion para iniciar el juego debe ser tambien un modal de forma tal que el tablero siempre este visible
```

**Resultado:** Se implementaron las siguientes mejoras:

1. **Modales en lugar de paneles:**
   - Pantalla de inicio convertida en modal con overlay oscuro
   - Ranking convertido en modal con tabla de puntuaciones
   - Configuración convertida en modal con opciones
   - Todos los modales tienen botón de cierre (×) y se pueden cerrar haciendo clic fuera

2. **Pausa/continuación automática:**
   - Al abrir un modal (ranking o configuración), el juego se pausa automáticamente si está corriendo
   - Al cerrar el modal, el juego continúa automáticamente solo si fue pausado por el modal
   - Si el usuario pausó manualmente, no se reanuda al cerrar el modal
   - Se usa `wasRunningBeforeModal` para distinguir entre pausa manual y automática

3. **Tablero siempre visible:**
   - El tablero y la información del juego están siempre visibles
   - Los modales aparecen como overlay sobre el contenido
   - El canvas se dibuja incluso antes de iniciar el juego

4. **Mejoras de UX:**
   - Animación de entrada para los modales
   - Backdrop blur en el overlay
   - Estilos responsivos para móviles
   - Botones de cierre con efecto hover

---

## Prompt 5: Corrección de Bug

**Prompt:**
```
No se esta reanudando automaticamente el juego cuando se cierran los modales de ranking y Configuracion
```

**Resultado:** Se corrigió un bug en el método `pause()` del servicio `TetrisService`:

**Problema identificado:**
- El método `pause()` verificaba el estado antiguo en lugar del nuevo estado
- Esto impedía que el juego se reanudara correctamente

**Solución implementada:**
- Se corrigió la lógica para verificar el nuevo estado de pausa antes de actualizarlo
- Ahora el método `pause()`:
  1. Guarda el nuevo estado de pausa antes de actualizarlo
  2. Verifica el nuevo estado (no el antiguo) para decidir si iniciar el game loop
  3. Inicia el loop solo cuando el juego se está reanudando (nuevo estado = no pausado)

**Funcionamiento actual:**
1. Al abrir ranking o configuración:
   - Si el juego está corriendo, se pausa automáticamente
   - Se guarda `wasRunningBeforeModal = true`

2. Al cerrar el modal:
   - Si `wasRunningBeforeModal` es `true`, se llama a `pause()` para reanudar
   - El método `pause()` detecta que se está reanudando y inicia el game loop

---

## Resumen de Tecnologías Utilizadas

- **Angular 17**: Framework principal
- **Canvas API**: Renderizado del juego
- **RxJS**: Manejo de estado reactivo y eventos
- **TypeScript**: Tipado estático
- **CSS3**: Estilos y animaciones
- **localStorage**: Persistencia del ranking

## Estructura Final del Proyecto

```
tetris-angular/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── tetris.models.ts      # Modelos e interfaces
│   │   ├── services/
│   │   │   ├── tetris.service.ts     # Lógica del juego con RxJS
│   │   │   └── ranking.service.ts    # Servicio de ranking
│   │   ├── app.component.ts          # Componente principal
│   │   ├── app.component.html         # Template
│   │   └── app.component.css          # Estilos
│   ├── styles.css                     # Estilos globales
│   ├── index.html                     # HTML principal
│   └── main.ts                        # Punto de entrada
├── angular.json                       # Configuración Angular
├── package.json                       # Dependencias
├── tsconfig.json                      # Configuración TypeScript
└── prompts.md                         # Este archivo
```

---

## Notas de Desarrollo

- El proyecto utiliza Canvas API nativo sin dependencias de librerías de juegos pesadas
- RxJS BehaviorSubject se usa para el manejo reactivo del estado del juego
- Observables se utilizan para el game loop y eventos del teclado
- Arquitectura modular con servicios y modelos separados
- El ranking se persiste en localStorage del navegador
- Los modales tienen animaciones suaves y son completamente responsivos

