import type { MazeGrid } from '../types/maze';

export const createMazeGrid = (width: number, height: number): MazeGrid => {
    return Array.from({ length: height }, (_, y) =>
        Array.from({ length: width }, (_, x) => ({
            hasVisited: false,
            hasTopWall: true,
            hasBottomWall: true,
            hasLeftWall: true,
            hasRightWall: true,
            isStart: false,
            isEnd: false,
            x,
            y
        }))
    );
};