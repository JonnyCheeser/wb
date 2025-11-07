// WorldBox - God Simulator Game

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // World settings
        this.tileSize = 8;
        this.worldWidth = 100;
        this.worldHeight = 80;

        // Set canvas size
        this.canvas.width = this.worldWidth * this.tileSize;
        this.canvas.height = this.worldHeight * this.tileSize;

        // Game state
        this.world = [];
        this.entities = [];
        this.particles = [];
        this.selectedTool = 'grass';
        this.brushSize = 2;
        this.isPaused = false;
        this.gameSpeed = 1;
        this.year = 0;
        this.frameCount = 0;
        this.isMouseDown = false;

        // FPS tracking
        this.fps = 60;
        this.lastFrameTime = Date.now();
        this.frameCount = 0;

        // Initialize world
        this.initWorld();
        this.setupEventListeners();
        this.gameLoop();
    }

    initWorld() {
        // Create terrain with procedural generation
        for (let y = 0; y < this.worldHeight; y++) {
            this.world[y] = [];
            for (let x = 0; x < this.worldWidth; x++) {
                // Simple noise-like terrain generation
                const noise = this.noise(x * 0.05, y * 0.05);
                let type = 'grass';

                if (noise < 0.3) {
                    type = 'water';
                } else if (noise > 0.7) {
                    type = 'mountain';
                } else if (noise > 0.5) {
                    type = 'sand';
                }

                this.world[y][x] = {
                    type: type,
                    temperature: 20 + Math.random() * 10
                };
            }
        }
    }

    // Simple pseudo-random noise function
    noise(x, y) {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        return (n - Math.floor(n));
    }

    setupEventListeners() {
        // Tool selection
        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tool-btn[data-tool]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedTool = btn.dataset.tool;
            });
        });

        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => {
            this.isMouseDown = true;
            this.handleMouseAction(e);
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isMouseDown) {
                this.handleMouseAction(e);
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            this.isMouseDown = false;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.isMouseDown = false;
        });

        // Control buttons
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.isPaused = !this.isPaused;
            document.getElementById('pauseBtn').textContent = this.isPaused ? '▶️ Play' : '⏸️ Pause';
        });

        document.getElementById('speedBtn').addEventListener('click', () => {
            this.gameSpeed = this.gameSpeed === 1 ? 2 : this.gameSpeed === 2 ? 4 : 1;
            document.getElementById('speedBtn').textContent = `⏩ Speed: ${this.gameSpeed}x`;
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('Clear all entities?')) {
                this.entities = [];
                this.particles = [];
            }
        });

        document.getElementById('randomBtn').addEventListener('click', () => {
            this.generateRandomWorld();
        });

        // Brush size
        document.getElementById('brushSize').addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            document.getElementById('brushSizeValue').textContent = this.brushSize;
        });
    }

    handleMouseAction(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.tileSize);
        const y = Math.floor((e.clientY - rect.top) / this.tileSize);

        // Apply tool in brush radius
        for (let dy = -this.brushSize; dy <= this.brushSize; dy++) {
            for (let dx = -this.brushSize; dx <= this.brushSize; dx++) {
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= this.brushSize) {
                    this.applyTool(x + dx, y + dy);
                }
            }
        }
    }

    applyTool(x, y) {
        if (x < 0 || x >= this.worldWidth || y < 0 || y >= this.worldHeight) return;

        switch (this.selectedTool) {
            case 'grass':
            case 'water':
            case 'sand':
            case 'mountain':
                this.world[y][x].type = this.selectedTool;
                break;

            case 'human':
                this.spawnEntity(x, y, 'human');
                break;

            case 'animal':
                this.spawnEntity(x, y, 'animal');
                break;

            case 'tree':
                this.spawnEntity(x, y, 'tree');
                break;

            case 'lightning':
                this.createLightning(x, y);
                break;

            case 'meteor':
                this.createMeteor(x, y);
                break;

            case 'heal':
                this.healArea(x, y);
                break;

            case 'bomb':
                this.createExplosion(x, y);
                break;
        }
    }

    spawnEntity(x, y, type) {
        // Check if tile is suitable
        const tile = this.world[y][x];
        if (tile.type === 'water' && type !== 'animal') return;

        // Avoid spawning on same location
        const existing = this.entities.find(e => e.x === x && e.y === y);
        if (existing) return;

        const entity = {
            x: x,
            y: y,
            type: type,
            health: 100,
            age: 0,
            energy: 100,
            vx: 0,
            vy: 0,
            target: null,
            lastReproduction: 0
        };

        if (type === 'human') {
            entity.color = `hsl(${Math.random() * 30 + 20}, 70%, 60%)`;
        } else if (type === 'animal') {
            entity.color = `hsl(${Math.random() * 60 + 200}, 50%, 70%)`;
        }

        this.entities.push(entity);
    }

    createLightning(x, y) {
        // Damage entities
        this.entities.forEach(entity => {
            const dist = Math.hypot(entity.x - x, entity.y - y);
            if (dist < 3) {
                entity.health -= 50 + Math.random() * 50;
            }
        });

        // Create particles
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: x * this.tileSize,
                y: y * this.tileSize,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                life: 20,
                color: '#ffff00'
            });
        }
    }

    createMeteor(x, y) {
        // Destroy terrain
        for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= 3) {
                    const tx = x + dx;
                    const ty = y + dy;
                    if (tx >= 0 && tx < this.worldWidth && ty >= 0 && ty < this.worldHeight) {
                        this.world[ty][tx].type = Math.random() < 0.5 ? 'sand' : 'mountain';
                    }
                }
            }
        }

        // Kill entities
        this.entities = this.entities.filter(entity => {
            const dist = Math.hypot(entity.x - x, entity.y - y);
            return dist > 4;
        });

        // Create explosion particles
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: x * this.tileSize,
                y: y * this.tileSize,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30,
                color: '#ff6600'
            });
        }
    }

    healArea(x, y) {
        this.entities.forEach(entity => {
            const dist = Math.hypot(entity.x - x, entity.y - y);
            if (dist < 4) {
                entity.health = Math.min(100, entity.health + 30);
                // Create heal particles
                this.particles.push({
                    x: entity.x * this.tileSize,
                    y: entity.y * this.tileSize,
                    vx: 0,
                    vy: -2,
                    life: 20,
                    color: '#00ff00'
                });
            }
        });
    }

    createExplosion(x, y) {
        // Damage area
        for (let dy = -4; dy <= 4; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= 4) {
                    const tx = x + dx;
                    const ty = y + dy;
                    if (tx >= 0 && tx < this.worldWidth && ty >= 0 && ty < this.worldHeight) {
                        if (Math.random() < 0.3) {
                            this.world[ty][tx].type = 'sand';
                        }
                    }
                }
            }
        }

        // Damage entities
        this.entities.forEach(entity => {
            const dist = Math.hypot(entity.x - x, entity.y - y);
            if (dist < 5) {
                entity.health -= 60 + Math.random() * 40;
            }
        });

        // Create explosion particles
        for (let i = 0; i < 40; i++) {
            this.particles.push({
                x: x * this.tileSize,
                y: y * this.tileSize,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 25,
                color: Math.random() < 0.5 ? '#ff0000' : '#ff9900'
            });
        }
    }

    generateRandomWorld() {
        this.entities = [];
        this.particles = [];
        this.initWorld();

        // Spawn random entities
        for (let i = 0; i < 50; i++) {
            const x = Math.floor(Math.random() * this.worldWidth);
            const y = Math.floor(Math.random() * this.worldHeight);
            if (Math.random() < 0.6) {
                this.spawnEntity(x, y, 'human');
            } else if (Math.random() < 0.7) {
                this.spawnEntity(x, y, 'animal');
            } else {
                this.spawnEntity(x, y, 'tree');
            }
        }
    }

    updateEntities() {
        // Update entities
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const entity = this.entities[i];

            // Remove dead entities
            if (entity.health <= 0) {
                this.entities.splice(i, 1);
                continue;
            }

            // Skip trees
            if (entity.type === 'tree') {
                entity.age++;
                continue;
            }

            // Age and energy
            entity.age++;
            entity.energy -= 0.1;

            // Die of old age or starvation
            if (entity.age > 5000 || entity.energy <= 0) {
                entity.health -= 1;
            }

            // Movement AI
            if (Math.random() < 0.1) {
                // Random movement
                entity.vx = (Math.random() - 0.5) * 2;
                entity.vy = (Math.random() - 0.5) * 2;
            }

            // Move
            entity.x += entity.vx;
            entity.y += entity.vy;

            // Friction
            entity.vx *= 0.9;
            entity.vy *= 0.9;

            // Bounds
            entity.x = Math.max(0, Math.min(this.worldWidth - 1, entity.x));
            entity.y = Math.max(0, Math.min(this.worldHeight - 1, entity.y));

            // Round position for tile checking
            const tileX = Math.floor(entity.x);
            const tileY = Math.floor(entity.y);

            // Avoid water for humans
            if (entity.type === 'human' && this.world[tileY] && this.world[tileY][tileX]) {
                if (this.world[tileY][tileX].type === 'water') {
                    entity.health -= 0.5;
                }
            }

            // Find food (trees)
            if (entity.energy < 50) {
                const nearbyTree = this.entities.find(e => {
                    return e.type === 'tree' &&
                           Math.hypot(e.x - entity.x, e.y - entity.y) < 10;
                });

                if (nearbyTree) {
                    // Move towards tree
                    const dx = nearbyTree.x - entity.x;
                    const dy = nearbyTree.y - entity.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 0) {
                        entity.vx += (dx / dist) * 0.1;
                        entity.vy += (dy / dist) * 0.1;
                    }

                    // Eat if close
                    if (dist < 1) {
                        entity.energy = Math.min(100, entity.energy + 20);
                        nearbyTree.health -= 10;
                    }
                }
            }

            // Reproduction
            if (entity.age > 200 && entity.energy > 60 && entity.age - entity.lastReproduction > 500) {
                // Find mate nearby
                const mate = this.entities.find(e => {
                    return e.type === entity.type &&
                           e !== entity &&
                           Math.hypot(e.x - entity.x, e.y - entity.y) < 3 &&
                           e.age > 200 &&
                           e.energy > 60;
                });

                if (mate && this.entities.length < 500) {
                    // Create offspring
                    const childX = Math.floor((entity.x + mate.x) / 2);
                    const childY = Math.floor((entity.y + mate.y) / 2);
                    this.spawnEntity(childX, childY, entity.type);

                    entity.lastReproduction = entity.age;
                    mate.lastReproduction = mate.age;
                    entity.energy -= 20;
                    mate.energy -= 20;
                }
            }
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2; // gravity
            p.life--;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw terrain
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                const tile = this.world[y][x];
                let color;

                switch (tile.type) {
                    case 'grass':
                        color = '#4CAF50';
                        break;
                    case 'water':
                        color = '#2196F3';
                        break;
                    case 'sand':
                        color = '#FDD835';
                        break;
                    case 'mountain':
                        color = '#757575';
                        break;
                }

                this.ctx.fillStyle = color;
                this.ctx.fillRect(x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize);
            }
        }

        // Draw entities
        this.entities.forEach(entity => {
            const screenX = entity.x * this.tileSize;
            const screenY = entity.y * this.tileSize;

            if (entity.type === 'tree') {
                this.ctx.fillStyle = '#2E7D32';
                this.ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize * 1.5);
            } else if (entity.type === 'human') {
                this.ctx.fillStyle = entity.color;
                this.ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize);
                // Draw health bar
                if (entity.health < 100) {
                    this.ctx.fillStyle = 'red';
                    this.ctx.fillRect(screenX, screenY - 2, this.tileSize, 1);
                    this.ctx.fillStyle = 'green';
                    this.ctx.fillRect(screenX, screenY - 2, this.tileSize * (entity.health / 100), 1);
                }
            } else if (entity.type === 'animal') {
                this.ctx.fillStyle = entity.color;
                this.ctx.beginPath();
                this.ctx.arc(screenX + this.tileSize / 2, screenY + this.tileSize / 2, this.tileSize / 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });

        // Draw particles
        this.particles.forEach(p => {
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life / 30;
            this.ctx.fillRect(p.x, p.y, 3, 3);
            this.ctx.globalAlpha = 1;
        });

        // Update UI
        document.getElementById('population').textContent = `Population: ${this.entities.filter(e => e.type === 'human' || e.type === 'animal').length}`;
        document.getElementById('time').textContent = `Year: ${Math.floor(this.year)}`;

        // Update FPS
        const now = Date.now();
        if (now - this.lastFrameTime >= 1000) {
            this.fps = Math.round(this.frameCount * 1000 / (now - this.lastFrameTime));
            document.getElementById('fps').textContent = `FPS: ${this.fps}`;
            this.lastFrameTime = now;
            this.frameCount = 0;
        }
        this.frameCount++;
    }

    gameLoop() {
        if (!this.isPaused) {
            for (let i = 0; i < this.gameSpeed; i++) {
                this.updateEntities();
                this.updateParticles();
                this.year += 0.01;
            }
        }

        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start game when page loads
window.addEventListener('load', () => {
    new Game();
});
