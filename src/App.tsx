import { CONFIG } from './constants/config';
import MazeRenderer from './components/MazeRenderer';
import { createMazeGrid } from './utils/mazeUtils';
import './App.css';

function App() {
  const mazeGrid = createMazeGrid(CONFIG.maze_width, CONFIG.maze_height);

  return <MazeRenderer grid={mazeGrid} />;
}

export default App
