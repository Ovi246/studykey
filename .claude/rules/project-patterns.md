# StudyKey Project Patterns

## Environment Variables & Security

### Configuration Management
- **All credentials in `.env`**: Cloudinary API keys, secrets, etc.
- **Never hardcode**: Always use `process.env.VARIABLE_NAME`
- **Dual naming**: Both `EXPO_PUBLIC_*` (for Expo) and regular names (for Node.js scripts)
- **Template**: `.env.example` shows required variables (without actual values)

### Security Rules
1. `.env` is gitignored - never commit credentials
2. Use `.env.example` as documentation
3. Validate env vars before use (exit if missing)
4. Keep production and development credentials separate

## Card Component Architecture
Each card type has a dedicated component:
- `Animated3DCard` - General animated card (fruits, animals, shapes)
- `Animated3DCardNumbers` - Numbers with counting grid integration
- `Flashcard` + `FlyingCard` - Swipeable Tinder-style cards
- `Static3DCard` - Three.js 3D variant

When adding new card types, create a new component following the `Animated3DCard` pattern:
- Accept `card`, `showBack`, `onFlip`, `isAutoPlaying`, `isPlayingAudio`, `highlightedText` props
- Handle flip animation internally
- Support audio highlight callbacks

## Auto-Play State Machine (toddler-category.tsx)
Steps: `front` -> `front-sentence` -> `back` -> `back-sentence` -> next card
- Use `autoPlayStepRef` (not just state) for async callback access
- Category-specific behavior:
  - `animals-letters`: Skip front audio, start from back (animal name)
  - `numbers-objects`: Component handles sequence internally (counting)
  - `fruits-colors`/`shapes`: Full front->back sequence
- Safety timeout (4s) prevents stuck states
- Pause/resume saves state in `pausedAutoPlayState`

## Data Loading Pattern
1. CSV data bundled in `data/csvData.ts` as string constants
2. Parsed at runtime by category-specific parsers in `data/loadToddlers.ts`
3. Fallback data provided for each category if parsing fails
4. Image resolvers: `data/cards.js` (animals), `data/numberImages.ts` (numbers)

## Adding New Products
1. Add to `PRODUCTS` array in `data/products.ts`
2. Set `componentType` and `routePath`
3. Create screen in `app/` directory
4. Register in `app/_layout.tsx` Stack.Screen
5. Add icon/features in `app/menu.tsx` switch statements

## Adding New Toddler Categories
1. Add category ID to `ToddlerCard.category` union type
2. Add to `TODDLER_CATEGORIES` array in `types/toddlerTypes.ts`
3. Add parser function in `data/loadToddlers.ts`
4. Add fallback data in `data/loadToddlers.ts`
5. Add audio files with naming convention `{categoryId}_{cardId}_{type}.mp3`

## Progress Storage Keys Convention
```
toddler_progress_{categoryId}     -> card index (number as string)
tracing_{categoryId}              -> JSON CategoryTracingProgress
studykey_progress_{productId}     -> card index (number as string)
studykey_last_product             -> product ID string
studykey_last_visited             -> JSON {type, id, timestamp}
studykey_progress                 -> "true" flag
toddler_last_category             -> category ID string
```

## File Naming Conventions
- Screens: kebab-case (`toddler-category.tsx`)
- Components: PascalCase (`Animated3DCard.tsx`)
- Data/Utils: camelCase (`loadToddlers.ts`, `progressTracker.ts`)
- Types: camelCase (`toddlerTypes.ts`)

## Import Conventions
- Use `@/` alias for absolute imports from project root
- Relative imports (`../`) only for adjacent directories
- Import order: external packages -> `@/` imports -> relative imports
