import { CONFIG } from './constants/config';
import MazeRenderer from './components/MazeRenderer';
import { createMazeGrid } from './utils/mazeUtils';
import './App.css';
import { generateMazeWithDFS } from './algorithms';

function App() {
  const mazeGrid = createMazeGrid(CONFIG.maze_width, CONFIG.maze_height);
  const generatedMaze = generateMazeWithDFS(mazeGrid);

  return <MazeRenderer grid={generatedMaze} />;
}

export default App
