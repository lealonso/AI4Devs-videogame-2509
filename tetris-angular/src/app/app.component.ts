import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TetrisService } from './services/tetris.service';
import { RankingService } from './services/ranking.service';
import { GameState, BOARD_WIDTH, BOARD_HEIGHT, CELL_SIZE, PlayerScore } from './models/tetris.models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('gameCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('nextCanvas', { static: false }) nextCanvasRef!: ElementRef<HTMLCanvasElement>;

  gameState: GameState | null = null;
  ranking: PlayerScore[] = [];
  showRanking = false;
  showConfig = false;
  playerName = '';
  showNameInput = false;
  private wasRunningBeforeModal = false; // Rastrea si el juego estaba corriendo antes de abrir el modal
  private subscription: Subscription = new Subscription();
  private ctx: CanvasRenderingContext2D | null = null;
  private nextCtx: CanvasRenderingContext2D | null = null;

  constructor(
    private tetrisService: TetrisService,
    private rankingService: RankingService
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.tetrisService.getGameState().subscribe(state => {
        this.gameState = state;
        this.draw();
        
        // Si el juego terminó y no se ha mostrado el input de nombre
        if (state.isGameOver && !this.showNameInput && state.score > 0) {
          this.showNameInput = true;
        }
      })
    );

    this.subscription.add(
      this.rankingService.getRanking().subscribe(ranking => {
        this.ranking = ranking;
      })
    );
  }

  ngAfterViewInit(): void {
    this.setupCanvas();
    this.setupKeyboardControls();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private setupCanvas(): void {
    if (this.canvasRef?.nativeElement) {
      const canvas = this.canvasRef.nativeElement;
      canvas.width = BOARD_WIDTH * CELL_SIZE;
      canvas.height = BOARD_HEIGHT * CELL_SIZE;
      this.ctx = canvas.getContext('2d');
    }

    if (this.nextCanvasRef?.nativeElement) {
      const canvas = this.nextCanvasRef.nativeElement;
      canvas.width = 4 * CELL_SIZE;
      canvas.height = 4 * CELL_SIZE;
      this.nextCtx = canvas.getContext('2d');
    }
  }

  private setupKeyboardControls(): void {
    document.addEventListener('keydown', (event) => {
      if (!this.gameState) return;

      // Solo permitir controles si el juego ha comenzado y no está en pausa
      if (!this.gameState.isStarted || this.gameState.isPaused || this.gameState.isGameOver) {
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          this.tetrisService.moveLeft();
          break;
        case 'ArrowRight':
          event.preventDefault();
          this.tetrisService.moveRight();
          break;
        case 'ArrowDown':
          event.preventDefault();
          this.tetrisService.moveDown();
          break;
        case 'ArrowUp':
          event.preventDefault();
          this.tetrisService.rotate();
          break;
        case ' ':
          event.preventDefault();
          this.tetrisService.drop();
          break;
        case 'p':
        case 'P':
          event.preventDefault();
          this.tetrisService.pause();
          break;
      }
    });
  }

  private draw(): void {
    if (!this.ctx || !this.nextCtx || !this.gameState) return;

    // Dibujar incluso si el juego no ha comenzado para mostrar las piezas iniciales
    this.drawBoard();
    if (this.gameState.currentPiece) {
      this.drawCurrentPiece();
    }
    if (this.gameState.nextPiece) {
      this.drawNextPiece();
    }
  }

  private drawBoard(): void {
    if (!this.ctx || !this.gameState) return;

    const { board } = this.gameState;
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, BOARD_WIDTH * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);

    // Dibujar grid solo si showGrid está activado
    if (this.gameState.showGrid) {
      this.ctx.strokeStyle = '#333333';
      this.ctx.lineWidth = 1;
    }

    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (board[y][x] !== 0) {
          this.ctx.fillStyle = '#888888';
          this.ctx.fillRect(
            x * CELL_SIZE,
            y * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
          );
        }

        if (this.gameState.showGrid) {
          this.ctx.strokeRect(
            x * CELL_SIZE,
            y * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
          );
        }
      }
    }
  }

  private drawCurrentPiece(): void {
    if (!this.ctx || !this.gameState?.currentPiece) return;

    const { currentPiece } = this.gameState;
    this.ctx.fillStyle = currentPiece.color;

    for (let y = 0; y < currentPiece.shape.length; y++) {
      for (let x = 0; x < currentPiece.shape[y].length; x++) {
        if (currentPiece.shape[y][x]) {
          const posX = (currentPiece.position.x + x) * CELL_SIZE;
          const posY = (currentPiece.position.y + y) * CELL_SIZE;

          if (posY >= 0) {
            this.ctx.fillRect(posX, posY, CELL_SIZE, CELL_SIZE);
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(posX, posY, CELL_SIZE, CELL_SIZE);
          }
        }
      }
    }
  }

  private drawNextPiece(): void {
    if (!this.nextCtx || !this.gameState?.nextPiece) return;

    const { nextPiece } = this.gameState;
    this.nextCtx.clearRect(0, 0, 4 * CELL_SIZE, 4 * CELL_SIZE);
    this.nextCtx.fillStyle = '#000000';
    this.nextCtx.fillRect(0, 0, 4 * CELL_SIZE, 4 * CELL_SIZE);

    this.nextCtx.fillStyle = nextPiece.color;
    const offsetX = (4 - nextPiece.shape[0].length) / 2;
    const offsetY = (4 - nextPiece.shape.length) / 2;

    for (let y = 0; y < nextPiece.shape.length; y++) {
      for (let x = 0; x < nextPiece.shape[y].length; x++) {
        if (nextPiece.shape[y][x]) {
          const posX = (offsetX + x) * CELL_SIZE;
          const posY = (offsetY + y) * CELL_SIZE;
          this.nextCtx.fillRect(posX, posY, CELL_SIZE, CELL_SIZE);
          this.nextCtx.strokeStyle = '#ffffff';
          this.nextCtx.lineWidth = 2;
          this.nextCtx.strokeRect(posX, posY, CELL_SIZE, CELL_SIZE);
        }
      }
    }
  }

  onStart(): void {
    this.tetrisService.startGame();
    // Cerrar el modal de inicio
  }

  onReset(): void {
    this.showNameInput = false;
    this.playerName = '';
    this.wasRunningBeforeModal = false;
    this.tetrisService.reset();
  }

  onToggleGrid(): void {
    this.tetrisService.toggleGrid();
  }

  onToggleRanking(): void {
    const wasOpen = this.showRanking;
    const wasRunning = this.gameState?.isStarted && !this.gameState?.isPaused && !this.gameState?.isGameOver;
    
    this.showRanking = !this.showRanking;
    this.showConfig = false;
    
    // Pausar/continuar automáticamente
    if (this.showRanking && !wasOpen) {
      // Abrir ranking - pausar si el juego está corriendo
      if (wasRunning) {
        this.wasRunningBeforeModal = true;
        this.tetrisService.pause();
      } else {
        this.wasRunningBeforeModal = false;
      }
    } else if (!this.showRanking && wasOpen) {
      // Cerrar ranking - continuar si estaba corriendo antes
      if (this.wasRunningBeforeModal) {
        this.wasRunningBeforeModal = false;
        // Esperar un ciclo para que el estado se actualice
        setTimeout(() => {
          // Verificar que el juego sigue pausado (no fue reanudado manualmente)
          if (this.gameState?.isStarted && this.gameState?.isPaused && !this.gameState?.isGameOver) {
            this.tetrisService.pause(); // Toggle para continuar
          }
        }, 100);
      }
    }
  }

  onToggleConfig(): void {
    const wasOpen = this.showConfig;
    const wasRunning = this.gameState?.isStarted && !this.gameState?.isPaused && !this.gameState?.isGameOver;
    
    this.showConfig = !this.showConfig;
    this.showRanking = false;
    
    // Pausar/continuar automáticamente
    if (this.showConfig && !wasOpen) {
      // Abrir configuración - pausar si el juego está corriendo
      if (wasRunning) {
        this.wasRunningBeforeModal = true;
        this.tetrisService.pause();
      } else {
        this.wasRunningBeforeModal = false;
      }
    } else if (!this.showConfig && wasOpen) {
      // Cerrar configuración - continuar si estaba corriendo antes
      if (this.wasRunningBeforeModal) {
        this.wasRunningBeforeModal = false;
        // Esperar un ciclo para que el estado se actualice
        setTimeout(() => {
          // Verificar que el juego sigue pausado (no fue reanudado manualmente)
          if (this.gameState?.isStarted && this.gameState?.isPaused && !this.gameState?.isGameOver) {
            this.tetrisService.pause(); // Toggle para continuar
          }
        }, 100);
      }
    }
  }

  onPause(): void {
    // Si el usuario pausa manualmente, no estaba corriendo antes del modal
    this.wasRunningBeforeModal = false;
    this.tetrisService.pause();
  }

  onSaveScore(): void {
    if (this.gameState && this.gameState.isGameOver) {
      this.rankingService.addScore(
        this.playerName,
        this.gameState.score,
        this.gameState.level,
        this.gameState.lines
      );
      this.showNameInput = false;
      this.playerName = '';
    }
  }

  onSkipScore(): void {
    this.showNameInput = false;
    this.playerName = '';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

