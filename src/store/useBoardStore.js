import { create } from "zustand";

const useBoardStore = create((set) => ({
    boards: [],
    currentBoard: null,
    setBoards: (boards) => set({ boards }),
    setCurrentBoard: (board) => set({ currentBoard: board }),
}));

export default useBoardStore;
