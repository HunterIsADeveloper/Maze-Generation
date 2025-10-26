import type { MazeGrid } from '../types/maze';

/**
 * ================================================================
 * DFS (Depth-First Search) Maze Generation Algorithm
 * ================================================================
 * 
 * This implementation uses the recursive backtracking algorithm to generate
 * perfect mazes (mazes with exactly one path between any two points).
 * 
 * Algorithm Overview:
 * 1. Start from a random edge cell and mark it as visited
 * 2. While there are unvisited neighbors:
 *    a. Choose one randomly and remove the wall between current and chosen cell
 *    b. Mark the chosen neighbor as visited and push it onto the stack
 * 3. If there are no unvisited neighbors, pop a cell from the stack (backtrack)
 * 4. Repeat until the stack is empty (all cells visited)
 * 5. Optimally select start/end points based on longest path distance
 * 
 * Time Complexity: O(n²) where n is the side length of the grid
 * Space Complexity: O(n²) for the grid and O(n) for the stack in worst case
 */

/**
 * Represents a coordinate pair in the maze grid
 */
type Coords = { x: number; y: number };

/**
 * Retrieves all cells that are on the perimeter/edge of the maze grid.
 * These cells are potential candidates for start and end points since they
 * can have openings to the outside of the maze.
 * 
 * @param grid - The maze grid to analyze
 * @returns Array of coordinates representing all edge cells (no duplicates)
 */
const getEdgeCells = (grid: MazeGrid): Coords[] => {
    const height = grid.length;
    const width = grid[0].length;
    const edgeCells: Coords[] = [];
    
    // Add edge cells (avoiding duplicates at corners)
    // First, add all cells from top and bottom rows
    for (let x = 0; x < width; x++) {
        edgeCells.push({ x, y: 0 }); // Top row
        if (height > 1) { // Only add bottom row if maze has more than 1 row
            edgeCells.push({ x, y: height - 1 }); // Bottom row
        }
    }
    
    // Then add left and right columns (excluding corners already added)
    for (let y = 1; y < height - 1; y++) {
        edgeCells.push({ x: 0, y }); // Left column
        if (width > 1) { // Only add right column if maze has more than 1 column
            edgeCells.push({ x: width - 1, y }); // Right column
        }
    }
    
    return edgeCells;
};

/**
 * Selects optimal start and end points for the maze based on path distance.
 * Uses a sampling approach for performance - tests only a subset of edge cells
 * instead of all possible combinations to find reasonably long paths.
 * 
 * @param grid - The completed maze grid with walls removed
 * @returns Object containing the selected start and end coordinates
 */
const selectOptimalStartAndEnd = (grid: MazeGrid): { start: Coords; end: Coords } => {
    const edgeCells = getEdgeCells(grid);
    
    // Use Fisher-Yates shuffle algorithm to randomize edge cell selection
    // This ensures different start/end points on each maze generation
    const shuffled = [...edgeCells];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; // Swap elements
    }
    
    // Limit sampling to 20 cells for performance on large mazes
    const maxSamples = Math.min(20, edgeCells.length);
    const sampledCells = shuffled.slice(0, maxSamples);
    
    // Initialize with fallback values in case no valid paths are found
    let bestDistance = 0;
    let bestPair = { start: sampledCells[0], end: sampledCells[sampledCells.length - 1] };
    
    // Test all combinations of sampled edge cells to find longest path
    for (let i = 0; i < sampledCells.length; i++) {
        for (let j = i + 1; j < sampledCells.length; j++) {
            const distance = findPathDistance(sampledCells[i], sampledCells[j], grid);
            if (distance > bestDistance) {
                bestDistance = distance;
                bestPair = { start: sampledCells[i], end: sampledCells[j] };
            }
        }
    }
    
    return bestPair;
};

/**
 * Calculates the actual walking distance between two points through the maze
 * using Breadth-First Search (BFS). This accounts for walls and finds the
 * shortest path through the maze corridors.
 * 
 * @param start - Starting coordinates
 * @param end - Target coordinates
 * @param grid - The maze grid with wall information
 * @returns The number of steps in the shortest path, or -1 if no path exists
 */
const findPathDistance = (start: Coords, end: Coords, grid: MazeGrid): number => {
    // Initialize BFS queue with starting position and distance 0
    const queue: { coords: Coords; distance: number }[] = [{ coords: start, distance: 0 }];
    const visited = new Set<string>();
    visited.add(`${start.x},${start.y}`);
    
    // Early termination threshold for performance optimization on large mazes
    // Prevents excessive computation for extremely long paths
    const maxDistance = grid.length + grid[0].length + 50;

    while (queue.length > 0) {
        const { coords: current, distance } = queue.shift()!;
        
        // Check if we've reached the destination
        if (current.x === end.x && current.y === end.y) {
            return distance;
        }
        
        // Early termination if path is getting unreasonably long
        if (distance > maxDistance) {
            return distance;
        }

        // Find all accessible neighboring cells (no walls blocking the path)
        const currentCell = grid[current.y][current.x];
        const neighbors: Coords[] = [];
        
        // Check each direction for accessibility
        if (!currentCell.hasTopWall && current.y > 0) {
            neighbors.push({ x: current.x, y: current.y - 1 }); // Up
        }
        if (!currentCell.hasBottomWall && current.y < grid.length - 1) {
            neighbors.push({ x: current.x, y: current.y + 1 }); // Down
        }
        if (!currentCell.hasLeftWall && current.x > 0) {
            neighbors.push({ x: current.x - 1, y: current.y }); // Left
        }
        if (!currentCell.hasRightWall && current.x < grid[0].length - 1) {
            neighbors.push({ x: current.x + 1, y: current.y }); // Right
        }

        // Add unvisited neighbors to the queue for exploration
        for (const neighbor of neighbors) {
            const key = `${neighbor.x},${neighbor.y}`;
            if (!visited.has(key)) {
                visited.add(key);
                queue.push({ coords: neighbor, distance: distance + 1 });
            }
        }
    }

    // Return -1 if no path exists between start and end
    return -1;
};

/**
 * Finds all unvisited neighboring cells that are valid for maze generation.
 * This function is used during the DFS traversal to determine which cells
 * can be visited next in the maze generation process.
 * 
 * @param current - The current cell coordinates
 * @param grid - The maze grid being generated
 * @returns Array of coordinates representing valid unvisited neighbors
 */
const getUnvisitedNeighbors = (current: Coords, grid: MazeGrid): Coords[] => {
    const neighbors: Coords[] = [];
    const { x, y } = current;
    
    // Define the four possible directions (up, right, down, left)
    const directions = [
        { x: x, y: y - 1 }, // Up
        { x: x + 1, y: y }, // Right
        { x: x, y: y + 1 }, // Down
        { x: x - 1, y: y }  // Left
    ];
    
    // Check each direction for validity
    for (const dir of directions) {
        // Ensure the neighbor is within grid bounds and hasn't been visited
        if (dir.x >= 0 && dir.x < grid[0].length && 
            dir.y >= 0 && dir.y < grid.length && 
            !grid[dir.y][dir.x].hasVisited) {
            neighbors.push(dir);
        }
    }
    
    return neighbors;
};

/**
 * Removes the wall between two adjacent cells to create a passage.
 * This is the core operation that connects cells during maze generation.
 * Both cells need to have their shared wall removed to create a bidirectional passage.
 * 
 * @param current - The current cell coordinates
 * @param next - The adjacent cell to connect to
 * @param grid - The maze grid being modified
 */
const removeWall = (current: Coords, next: Coords, grid: MazeGrid) => {
    const currentCell = grid[current.y][current.x];
    const nextCell = grid[next.y][next.x];
    
    // Determine the direction of movement and remove appropriate walls
    if (current.x === next.x) { // Vertical movement (same column)
        if (current.y > next.y) { // Moving up (current is below next)
            currentCell.hasTopWall = false;    // Remove current cell's top wall
            nextCell.hasBottomWall = false;    // Remove next cell's bottom wall
        } else { // Moving down (current is above next)
            currentCell.hasBottomWall = false; // Remove current cell's bottom wall
            nextCell.hasTopWall = false;       // Remove next cell's top wall
        }
    } else { // Horizontal movement (same row)
        if (current.x > next.x) { // Moving left (current is right of next)
            currentCell.hasLeftWall = false;   // Remove current cell's left wall
            nextCell.hasRightWall = false;     // Remove next cell's right wall
        } else { // Moving right (current is left of next)
            currentCell.hasRightWall = false;  // Remove current cell's right wall
            nextCell.hasLeftWall = false;      // Remove next cell's left wall
        }
    }
};

/**
 * Creates entry and exit points by removing outer walls from start and end cells.
 * This allows players to enter and exit the maze at the designated start/end points.
 * Only removes walls that face the exterior of the maze.
 * 
 * @param grid - The completed maze grid with start/end cells marked
 */
const createEntryExitPoints = (grid: MazeGrid) => {
    const height = grid.length;
    const width = grid[0].length;
    
    // Iterate through all cells to find start and end cells
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const cell = grid[y][x];
            
            // Only process cells marked as start or end points
            if (cell.isStart || cell.isEnd) {
                // Remove outer walls based on the cell's position on the grid edge
                if (y === 0) cell.hasTopWall = false;           // Top edge
                if (y === height - 1) cell.hasBottomWall = false; // Bottom edge
                if (x === 0) cell.hasLeftWall = false;          // Left edge
                if (x === width - 1) cell.hasRightWall = false; // Right edge
            }
        }
    }
};

/**
 * Main function that generates a perfect maze using Depth-First Search algorithm.
 * 
 * The algorithm works in two phases:
 * 1. Maze Generation: Uses DFS with backtracking to carve passages
 * 2. Start/End Selection: Analyzes the completed maze to find optimal entry/exit points
 * 
 * @param grid - Initial grid with all walls intact and no visited cells
 * @returns Completed maze grid with passages, start/end points, and entry/exit openings
 */
export const generateMazeWithDFS = (grid: MazeGrid): MazeGrid => {
    // ===========================================
    // PHASE 1: Generate the maze structure using DFS
    // ===========================================
    
    // Select a random edge cell as the temporary starting point for maze generation
    const edgeCells = getEdgeCells(grid);
    const tempStart = edgeCells[Math.floor(Math.random() * edgeCells.length)];
    
    // Initialize the DFS stack with the starting cell
    const stack = [tempStart];
    
    // Mark the starting cell as visited
    grid[tempStart.y][tempStart.x].hasVisited = true;

    // Main DFS loop - continue until all reachable cells are visited
    while (stack.length > 0) {
        // Peek at the current cell (top of stack) without removing it
        const current = stack[stack.length - 1];
        
        // Find all unvisited neighbors of the current cell
        const neighbors = getUnvisitedNeighbors(current, grid);

        if (neighbors.length > 0) {
            // Choose a random unvisited neighbor
            const next = neighbors[Math.floor(Math.random() * neighbors.length)];
            
            // Create a passage by removing the wall between current and chosen cell
            removeWall(current, next, grid);
            
            // Mark the chosen neighbor as visited
            grid[next.y][next.x].hasVisited = true;
            
            // Push the chosen neighbor onto the stack to continue from there
            stack.push(next);
        } else {
            // No unvisited neighbors - backtrack by popping from stack
            stack.pop();
        }
    }

    // ===========================================
    // PHASE 2: Select optimal start and end points
    // ===========================================
    
    // Analyze the completed maze to find the longest possible path
    const { start, end } = selectOptimalStartAndEnd(grid);
    
    // Clear any existing start/end markers from all cells
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[0].length; x++) {
            grid[y][x].isStart = false;
            grid[y][x].isEnd = false;
        }
    }
    
    // Set the new optimal start and end points
    grid[start.y][start.x].isStart = true;
    grid[end.y][end.x].isEnd = true;

    // Create openings in the maze perimeter for entry and exit
    createEntryExitPoints(grid);
    
    return grid;
};