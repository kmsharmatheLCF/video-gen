export interface CodeLine {
  lineNumber: number;
  code: string;
}

export type PlaybackStatus =
  | "idle"
  | "playing"
  | "paused"
  | "completed";

export interface PlaybackState {
   currentLine: number;
  currentCharacter: number;
  totalLines: number;
  status: PlaybackStatus;
  speed: number;
}