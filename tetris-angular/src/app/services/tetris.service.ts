import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, Subject, Subscription, merge } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import {
  GameState,
  Tetromino,
  Position,
  TETROMINOES,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  GameAction
} from '../models/tetris.models';

@Injectable({
  providedIn: 'root'
})
export class TetrisService {
  private initialState: GameState = {
    board: this.createEmptyBoard(),
    currentPiece: null,
    nextPiece: null,
    score: 0,
    level: 1,
    lines: 0,
    isGameOver: false,
    isPaused: false,
    isStarted: false,
    showGrid: true
  };

  private gameState$ = new BehaviorSubject<GameState>(this.initialState);
  private gameLoopSubscription: Subscription | null = null;
  private stopGameLoop$ = new Subject<void>();

  constructor() {
    // Inicializar el estado pero no iniciar el juego automáticamente
    this.initializeGame();
  }

  getGameState(): Observable<GameState> {
    return this.gameState$.asObservable();
  }

  private createEmptyBoard(): number[][] {
    return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(0));
  }

  private getRandomTetromino(): Tetromino {
    const keys = Object.keys(TETROMINOES);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    const tetromino = TETROMINOES[randomKey];
    
    return {
      shape: tetromino.shape.map(row => [...row]),
      color: tetromino.color,
      position: { x: Math.floor(BOARD_WIDTH / 2) - 1, y: 0 }
    };
  }

  private initializeGame(): void {
    const currentPiece = this.getRandomTetromino();
    const nextPiece = this.getRandomTetromino();
    
    this.gameState$.next({
      ...this.initialState,
      currentPiece,
      nextPiece
    });
  }

  startGame(): void {
    const state = this.gameState$.value;
    if (!state.isStarted) {
      this.gameState$.next({
        ...state,
        isStarted: true,
        isPaused: false
      });
      this.startGameLoop();
    }
  }

  toggleGrid(): void {
    const state = this.gameState$.value;
    this.gameState$.next({
      ...state,
      showGrid: !state.showGrid
    });
  }

  private startGameLoop(): void {
    // Cancelar suscripción anterior si existe
    if (this.gameLoopSubscription) {
      this.stopGameLoop$.next();
      this.gameLoopSubscription.unsubscribe();
    }

    const currentState = this.gameState$.value;
    if (currentState.isPaused || currentState.isGameOver) {
      return;
    }

    const speed = Math.max(100, 1000 - (currentState.level - 1) * 100);
    this.stopGameLoop$ = new Subject<void>();
    
    this.gameLoopSubscription = interval(speed).pipe(
      takeUntil(
        merge(
          this.stopGameLoop$,
          this.gameState$.pipe(
            filter(state => state.isPaused || state.isGameOver)
          )
        )
      )
    ).subscribe(() => {
      const state = this.gameState$.value;
      if (!state.isPaused && !state.isGameOver) {
        this.moveDown();
      }
    });
  }

  private isValidPosition(piece: Tetromino, board: number[][], offsetX = 0, offsetY = 0): boolean {
    const { shape, position } = piece;
    
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          const newX = position.x + x + offsetX;
          const newY = position.y + y + offsetY;

          if (
            newX < 0 ||
            newX >= BOARD_WIDTH ||
            newY >= BOARD_HEIGHT ||
            (newY >= 0 && board[newY][newX] !== 0)
          ) {
            return false;
          }
        }
      }
    }
    return true;
  }

  private mergePieceToBoard(piece: Tetromino, board: number[][]): number[][] {
    const newBoard = board.map(row => [...row]);
    const { shape, position, color } = piece;

    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          const boardY = position.y + y;
          const boardX = position.x + x;
          
          if (boardY >= 0) {
            newBoard[boardY][boardX] = 1; // Usamos 1 para indicar que hay bloque
          }
        }
      }
    }
    return newBoard;
  }

  private clearLines(board: number[][]): { newBoard: number[][]; linesCleared: number } {
    let linesCleared = 0;
    const newBoard: number[][] = [];

    for (let y = board.length - 1; y >= 0; y--) {
      if (board[y].every(cell => cell !== 0)) {
        linesCleared++;
      } else {
        newBoard.unshift([...board[y]]);
      }
    }

    while (newBoard.length < BOARD_HEIGHT) {
      newBoard.unshift(Array(BOARD_WIDTH).fill(0));
    }

    return { newBoard, linesCleared };
  }

  private rotatePiece(piece: Tetromino): Tetromino {
    const rotated = piece.shape[0].map((_, index) =>
      piece.shape.map(row => row[index]).reverse()
    );

    return {
      ...piece,
      shape: rotated
    };
  }

  moveLeft(): void {
    const state = this.gameState$.value;
    if (!state.currentPiece || state.isPaused || state.isGameOver) return;

    if (this.isValidPosition(state.currentPiece, state.board, -1, 0)) {
      this.gameState$.next({
        ...state,
        currentPiece: {
          ...state.currentPiece,
          position: { ...state.currentPiece.position, x: state.currentPiece.position.x - 1 }
        }
      });
    }
  }

  moveRight(): void {
    const state = this.gameState$.value;
    if (!state.currentPiece || state.isPaused || state.isGameOver) return;

    if (this.isValidPosition(state.currentPiece, state.board, 1, 0)) {
      this.gameState$.next({
        ...state,
        currentPiece: {
          ...state.currentPiece,
          position: { ...state.currentPiece.position, x: state.currentPiece.position.x + 1 }
        }
      });
    }
  }

  moveDown(): void {
    const state = this.gameState$.value;
    if (!state.currentPiece || state.isPaused || state.isGameOver) return;

    if (this.isValidPosition(state.currentPiece, state.board, 0, 1)) {
      this.gameState$.next({
        ...state,
        currentPiece: {
          ...state.currentPiece,
          position: { ...state.currentPiece.position, y: state.currentPiece.position.y + 1 }
        }
      });
    } else {
      this.lockPiece();
    }
  }

  rotate(): void {
    const state = this.gameState$.value;
    if (!state.currentPiece || state.isPaused || state.isGameOver) return;

    const rotated = this.rotatePiece(state.currentPiece);
    
    if (this.isValidPosition(rotated, state.board)) {
      this.gameState$.next({
        ...state,
        currentPiece: rotated
      });
    }
  }

  drop(): void {
    const state = this.gameState$.value;
    if (!state.currentPiece || state.isPaused || state.isGameOver) return;

    while (this.isValidPosition(state.currentPiece, state.board, 0, 1)) {
      this.gameState$.next({
        ...state,
        currentPiece: {
          ...state.currentPiece,
          position: { ...state.currentPiece.position, y: state.currentPiece.position.y + 1 }
        }
      });
    }
    this.lockPiece();
  }

  private lockPiece(): void {
    const state = this.gameState$.value;
    if (!state.currentPiece) return;

    const newBoard = this.mergePieceToBoard(state.currentPiece, state.board);
    const { newBoard: clearedBoard, linesCleared } = this.clearLines(newBoard);

    const pointsPerLine = [0, 40, 100, 300, 1200];
    const newScore = state.score + pointsPerLine[linesCleared] * (state.level + 1);
    const newLines = state.lines + linesCleared;
    const newLevel = Math.floor(newLines / 10) + 1;

    const nextPiece = state.nextPiece || this.getRandomTetromino();
    const currentPiece = this.getRandomTetromino();

    // Verificar game over
    if (!this.isValidPosition(currentPiece, clearedBoard)) {
      this.gameState$.next({
        ...state,
        board: clearedBoard,
        isGameOver: true
      });
      return;
    }

    this.gameState$.next({
      ...state,
      board: clearedBoard,
      currentPiece,
      nextPiece,
      score: newScore,
      level: newLevel,
      lines: newLines
    });

    // Reiniciar el game loop con nueva velocidad
    this.startGameLoop();
  }

  pause(): void {
    const state = this.gameState$.value;
    const newPausedState = !state.isPaused;
    
    this.gameState$.next({
      ...state,
      isPaused: newPausedState
    });
    
    // Si el nuevo estado es NO pausado (es decir, se está reanudando), iniciar el loop
    if (!newPausedState) {
      this.startGameLoop();
    }
  }

  reset(): void {
    const currentState = this.gameState$.value;
    this.initializeGame();
    // Mantener la configuración del grid
    const newState = this.gameState$.value;
    this.gameState$.next({
      ...newState,
      showGrid: currentState.showGrid
    });
  }

  handleAction(action: GameAction): void {
    switch (action) {
      case GameAction.MOVE_LEFT:
        this.moveLeft();
        break;
      case GameAction.MOVE_RIGHT:
        this.moveRight();
        break;
      case GameAction.MOVE_DOWN:
        this.moveDown();
        break;
      case GameAction.ROTATE:
        this.rotate();
        break;
      case GameAction.DROP:
        this.drop();
        break;
      case GameAction.PAUSE:
      case GameAction.RESUME:
        this.pause();
        break;
      case GameAction.RESET:
        this.reset();
        break;
    }
  }
}

