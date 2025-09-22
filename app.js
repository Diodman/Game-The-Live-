new Vue({
    el: '#app',
    data: {
        grid: [],
        gridSize: 25,
        isRunning: false,
        generation: 0,
        gameInterval: null,
        savedStates: []
    },
    computed: {
        aliveCells() {
            let count = 0;
            for (let i = 0; i < this.gridSize; i++) {
                for (let j = 0; j < this.gridSize; j++) {
                    if (this.grid[i][j]) count++;
                }
            }
            return count;
        }
    },
    created() {
        this.initializeGrid();
    },
    methods: {
        initializeGrid() {
            this.grid = [];
            for (let i = 0; i < this.gridSize; i++) {
                const row = [];
                for (let j = 0; j < this.gridSize; j++) {
                    row.push(false);
                }
                this.grid.push(row);
            }
            this.generation = 0;
        },
        
        toggleCell(row, col) {
            if (!this.isRunning) {
                const newRow = [...this.grid[row]];
                newRow[col] = !newRow[col];
                this.$set(this.grid, row, newRow);
            }
        },
        
        startGame() {
            if (!this.isRunning) {
                this.isRunning = true;
                this.gameInterval = setInterval(() => {
                    this.nextGeneration();
                }, 200);
            }
        },
        
        pauseGame() {
            if (this.isRunning) {
                this.isRunning = false;
                clearInterval(this.gameInterval);
            }
        },
        
        resetGame() {
            this.pauseGame();
            this.initializeGrid();
        },
        
        nextGeneration() {
            const newGrid = [];
            
            for (let i = 0; i < this.gridSize; i++) {
                const newRow = [];
                for (let j = 0; j < this.gridSize; j++) {
                    const neighbors = this.countNeighbors(i, j);
                    
                    if (this.grid[i][j]) {
                        newRow.push(neighbors === 2 || neighbors === 3);
                    } else {
                        newRow.push(neighbors === 3);
                    }
                }
                newGrid.push(newRow);
            }
            
            for (let i = 0; i < this.gridSize; i++) {
                this.$set(this.grid, i, newGrid[i]);
            }
            
            this.generation++;
        },
        
        countNeighbors(row, col) {
            let count = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (i === 0 && j === 0) continue; 
                    
                    const newRow = row + i;
                    const newCol = col + j;
                    
                    if (newRow >= 0 && newRow < this.gridSize && 
                        newCol >= 0 && newCol < this.gridSize) {
                        if (this.grid[newRow][newCol]) {
                            count++;
                        }
                    }
                }
            }
            return count;
        },

        saveState() {
            const gridCopy = JSON.parse(JSON.stringify(this.grid));
            
            this.savedStates.push({
                grid: gridCopy,
                generation: this.generation,
                timestamp: new Date().toLocaleTimeString()
            });
        },

        loadState(index) {
            this.pauseGame();
            
            const savedState = this.savedStates[index];
            this.grid = JSON.parse(JSON.stringify(savedState.grid));
            this.generation = savedState.generation;
        },

        deleteState(index) {
            this.savedStates.splice(index, 1);
        }
    },
    
    beforeDestroy() {
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
        }
    }
});