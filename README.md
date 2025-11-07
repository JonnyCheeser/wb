# WorldBox - God Simulator

A browser-based god simulation game inspired by WorldBox where you control worlds, spawn creatures, and watch civilizations evolve!

## Features

### Terrain Tools
- **Grass** - Create fertile grasslands
- **Water** - Place water bodies
- **Sand** - Create beaches and deserts
- **Mountain** - Build mountains and hills

### Life Forms
- **Humans** - Intelligent beings that form civilizations
  - Move around the world
  - Search for food (trees)
  - Reproduce when healthy and well-fed
  - Avoid water
  - Die from old age, starvation, or damage

- **Animals** - Wild creatures that roam the land
  - Similar behavior to humans
  - Different colors and characteristics
  - Can swim in water

- **Trees** - Source of food for creatures
  - Stationary plants
  - Can be consumed by hungry creatures
  - Regenerate slowly

### God Powers
- **Lightning** ⚡ - Strike areas with lightning bolts
  - Damages nearby creatures
  - Creates visual effects

- **Meteor** ☄️ - Summon devastating meteors
  - Destroys terrain
  - Kills all creatures in blast radius
  - Creates craters

- **Heal** 💚 - Heal creatures in an area
  - Restores health to nearby entities
  - Creates healing particle effects

- **Bomb** 💣 - Create explosions
  - Damages terrain and entities
  - Spectacular particle effects

### Game Controls
- **Pause/Play** - Stop or resume time
- **Speed Control** - Adjust simulation speed (1x, 2x, 4x)
- **Clear** - Remove all entities
- **Random** - Generate a random world with creatures
- **Brush Size** - Adjust tool radius (1-5)

## How to Play

1. Open `index.html` in a modern web browser
2. Select a tool from the toolbar
3. Click and drag on the canvas to use the tool
4. Watch your world come to life!

## Game Mechanics

### Creature Behavior
- **Movement**: Creatures move randomly but also seek goals (food, mates)
- **Energy**: Decreases over time, restored by eating trees
- **Health**: Damaged by powers, water (for humans), starvation
- **Reproduction**: Creatures reproduce when healthy, well-fed, and near a mate
- **Lifespan**: Creatures die of old age after ~5000 ticks

### World Simulation
- Procedurally generated terrain
- Real-time entity AI
- Population dynamics
- Year counter tracks time progression
- FPS counter for performance monitoring

## Technical Details

- **Engine**: HTML5 Canvas with JavaScript
- **World Size**: 100x80 tiles
- **Tile Size**: 8x8 pixels
- **Max Population**: 500 entities (performance limit)
- **Render**: ~60 FPS using requestAnimationFrame

## Tips

1. Create diverse biomes with different terrain types
2. Place trees as food sources for creatures
3. Spawn humans and animals in small groups
4. Use heal power to maintain populations
5. Watch for natural population balance
6. Experiment with disasters to shape civilizations
7. Adjust game speed to watch evolution faster

## Future Enhancements

Potential features for expansion:
- Building structures and villages
- Different races and species
- War and diplomacy between groups
- Advanced AI behaviors
- Weather and seasons
- Tech progression
- Save/load worlds
- Zoom and pan controls
- More terrain types
- Disease and plague mechanics

## Browser Compatibility

Works best in modern browsers:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This is a fan project inspired by WorldBox. Created for educational and entertainment purposes.

## Credits

Inspired by the original WorldBox - God Simulator by Maxim Karpenko.
