import type { Cell } from '../types/maze';

interface MazeCellProps {
  cell: Cell;
}

const MazeCell = ({ cell }: MazeCellProps) => {
  const classNames = [
    'maze-cell',
    cell.hasVisited ? 'visited' : '',
    cell.isStart ? 'start-cell' : '',
    cell.isEnd ? 'end-cell' : '',
    !cell.hasTopWall ? 'no-top-wall' : '',
    !cell.hasBottomWall ? 'no-bottom-wall' : '',
    !cell.hasLeftWall ? 'no-left-wall' : '',
    !cell.hasRightWall ? 'no-right-wall' : ''
  ].filter(Boolean).join(' ');

  return <div className={classNames} />;
};

export default MazeCell;