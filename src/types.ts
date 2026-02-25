export enum GameResult {
  WIN = 1,
  DRAW = 0.5,
  LOSS = 0
}

export interface Game {
  id: string;
  opponentRating: number;
  result: GameResult;
}

export interface RatingCalculation {
  initialRating: number;
  kFactor: number;
  games: Game[];
}
