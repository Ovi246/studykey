# Token Optimization Rules

## Minimize Context Usage
1. **Query graph first** - Use CodeGraphContext MCP to find file paths and relationships before reading files
2. **Read selectively** - Use line offset/limit params when reading large files
3. **Use Grep over Read** - Search for specific patterns instead of reading entire files
4. **Batch parallel reads** - Read multiple small files in parallel, never sequentially

## Project-Specific Shortcuts

### Key File Locations (avoid searching)
- Product definitions: `data/products.ts`
- Toddler types/categories: `types/toddlerTypes.ts`
- Progress tracking: `utils/progressTracker.ts`
- Audio mapping: `data/audioAssets.ts`
- Root layout: `app/_layout.tsx`
- Route screens: `app/*.tsx` (file = route)
- Components: `components/*.tsx`

### Common Modification Patterns
- **New screen**: Create `app/{name}.tsx` + add Stack.Screen in `app/_layout.tsx`
- **New component**: Create `components/{Name}.tsx`
- **New product**: Edit `data/products.ts` PRODUCTS array
- **New category**: Edit `types/toddlerTypes.ts` + `data/loadToddlers.ts`
- **Style changes**: Edit className (NativeWind) in the component
- **Audio changes**: Edit `data/audioAssets.ts` mapping

### Files That Are Large (read with offsets)
- `app/toddler-category.tsx` (~1300 lines) - Core learning screen
- `components/Animated3DCard.tsx` - Main card component
- `app/menu.tsx` (~500 lines) - Product selection
- `data/loadToddlers.ts` (~300 lines) - CSV parser

### Files That Are Small (safe to read fully)
- `types/toddlerTypes.ts` (~110 lines)
- `data/products.ts` (~150 lines)
- `utils/progressTracker.ts` (~230 lines)
- `constants/Colors.ts` - Theme colors
- `hooks/*.ts` - Custom hooks
