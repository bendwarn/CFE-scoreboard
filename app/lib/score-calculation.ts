export interface ScoreInput {
  category: 'hp' | 'shield'
  initial: number
}

export type ScoreEdit =
  | { kind: 'total'; points: number }
  | { kind: 'change'; points: number; critical: boolean }

export interface ScoreRequest {
  input: ScoreInput
  target: HTMLElement
  apply: (edit: ScoreEdit) => number
}

export interface ScoreDialog {
  open: (input: ScoreInput) => void
}
