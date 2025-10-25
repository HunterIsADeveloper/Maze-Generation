import type { MazeGrid } from '../types/maze';
import MazeCell from './MazeCell';

interface MazeRendererProps {
  grid: MazeGrid;
}

const MazeRenderer = ({ grid }: MazeRendererProps) => {
  return (
    <div className="maze-container">
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} className="maze-row">
          {row.map((cell, colIndex) => (
            <MazeCell key={`${rowIndex}-${colIndex}`} cell={cell} />
          ))}
        </div>
      ))}
    </div>
  );
};

export default MazeRenderer;