import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { PlayerScore } from '../models/tetris.models';

const RANKING_KEY = 'tetris_ranking';
const MAX_RANKING_SIZE = 10;

@Injectable({
  providedIn: 'root'
})
export class RankingService {
  private ranking$ = new BehaviorSubject<PlayerScore[]>(this.loadRanking());

  constructor() {
    this.loadRanking();
  }

  getRanking(): Observable<PlayerScore[]> {
    return this.ranking$.asObservable();
  }

  getRankingValue(): PlayerScore[] {
    return this.ranking$.value;
  }

  addScore(name: string, score: number, level: number, lines: number): void {
    const newScore: PlayerScore = {
      name: name.trim() || 'Anónimo',
      score,
      level,
      lines,
      date: new Date().toISOString()
    };

    const currentRanking = this.ranking$.value;
    const updatedRanking = [...currentRanking, newScore]
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_RANKING_SIZE);

    this.saveRanking(updatedRanking);
    this.ranking$.next(updatedRanking);
  }

  clearRanking(): void {
    const emptyRanking: PlayerScore[] = [];
    this.saveRanking(emptyRanking);
    this.ranking$.next(emptyRanking);
  }

  private loadRanking(): PlayerScore[] {
    try {
      const stored = localStorage.getItem(RANKING_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading ranking:', error);
    }
    return [];
  }

  private saveRanking(ranking: PlayerScore[]): void {
    try {
      localStorage.setItem(RANKING_KEY, JSON.stringify(ranking));
    } catch (error) {
      console.error('Error saving ranking:', error);
    }
  }
}

