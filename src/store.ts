import { create } from 'zustand';
type GameState = { speed: number; setSpeed: (speed: number) => void };
export const useGameStore = create<GameState>((set) => ({ speed: 0, setSpeed: (speed) => set({ speed }) }));