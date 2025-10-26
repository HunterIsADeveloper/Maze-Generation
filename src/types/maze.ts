export type Cell = {
  hasVisited: boolean;
  hasTopWall: boolean;
  hasBottomWall: boolean;
  hasLeftWall: boolean;
  hasRightWall: boolean;
  isStart: boolean;
  isEnd: boolean;
  x: number;
  y: number;
}

export type MazeGrid = Cell[][];