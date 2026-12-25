import { create } from 'zustand';
type GameState = {
 speed: number; touchX: number; touchY: number; touchRun: boolean; touchJump: boolean;
 setSpeed: (speed: number) => void;
 setTouchMove: (x: number, y: number) => void;
 setTouchRun: (active: boolean) => void;
 setTouchJump: (active: boolean) => void;
};
export const useGameStore = create<GameState>((set) => ({
 speed: 0, touchX: 0, touchY: 0, touchRun: false, touchJump: false,
 setSpeed: (speed) => set({ speed }),
 setTouchMove: (touchX, touchY) => set({ touchX, touchY }),
 setTouchRun: (touchRun) => set({ touchRun }),
 setTouchJump: (touchJump) => set({ touchJump }),
}));
