# StudyKey - Project Context for Claude Code

## Active Plan
- **Current phase**: Phase 0 - Onboarding + Level System
- **Plan file**: `.claude/plans/onboarding-levels.md`
- **Status**: Planned, not yet started
- **Full roadmap**: `docs/ROADMAP.md` (Phases 0-4, gamification, social, monetization)

## Finalized Decisions
- **Target audience**: Mixed (parents + kids + adults) — NOT kids-only
- **Onboarding**: 3-4 quick questions → UserProfile in AsyncStorage → personalized home
- **Level system**: Mixed approach — first 2 levels open, rest unlock by completing previous
- **Stars**: 1 = seen all cards, 2 = reviewed twice, 3 = mastered (3+ passes)
- **Content**: Spanish-English bilingual flashcards (matching existing CSV format)
- **Audio delivery**: Cloudinary remote + TTS fallback (plan to add per-category offline download)
- **Images**: Bundled in APK (small enough), audio is remote
- **Monetization**: Not decided yet — `isPremium` and `ContentTier` fields ready for future paywall
- **Store submission**: EAS Build + Submit, see `WORKFLOW.md` for full git/store workflow
- **Git workflow**: main (production) + develop (daily work) + feature/* branches

## Quick Reference
- **Platform**: React Native 0.79 + Expo 53 (SDK 53) + Expo Router v5
- **Styling**: NativeWind 4.1 (TailwindCSS 3.4) + StyleSheet for complex layouts
- **Animations**: react-native-reanimated 3.17 + react-native-gesture-handler
- **State**: React hooks + AsyncStorage (no Redux/Zustand, no backend yet)
- **Audio**: expo-av + expo-speech (TTS fallback) + Cloudinary remote audio
- **Navigation**: expo-router (file-based, Stack + Tabs)
- **TypeScript**: Strict mode, path alias `@/*` maps to project root
- **Package Manager**: yarn

## Architecture Overview
```
app/                    # Expo Router screens (file-based routing)
  _layout.tsx           # Root layout (Stack navigator, fonts, error boundary)
  index.tsx             # Landing page with continue/start buttons
  menu.tsx              # Product selection grid
  flashcards.tsx        # Swipeable flashcard deck (animals/food products)
  toddler-learning.tsx  # Toddler category selection
  toddler-category.tsx  # Core toddler learning screen (auto-play, audio, tracing)
  toddler-3d-cards.tsx  # 3D card view variant
  (tabs)/               # Tab-based screens (Home, Explore)
components/             # Reusable UI components
  Animated3DCard.tsx    # Main animated card (fruits, animals-letters, shapes)
  Animated3DCardNumbers.tsx  # Number-specific card with counting grid
  CountingGrid.tsx      # Interactive counting grid for numbers category
  LetterTracing.tsx     # SVG-based letter tracing component
  NumberTracing.tsx     # Number tracing component
  Flashcard.tsx         # Swipeable flashcard (Tinder-style) for animals/food
  FlipView.tsx          # 3D flip animation wrapper
  FlyingCard.tsx        # Card swipe physics with gesture handler
  Static3DCard.tsx      # Three.js 3D card rendering
  ErrorBoundary.tsx     # Global error boundary
  Confetti.tsx          # Celebration animation
  ui/                   # Base UI primitives (IconSymbol, TabBarBackground)
data/                   # Data layer
  products.ts           # Product configs (id, name, componentType, routes)
  loadToddlers.ts       # CSV parser for toddler cards by category
  loadAnimals.ts        # CSV parser for flashcard decks
  audioAssets.ts        # Audio file mapping (Cloudinary URLs)
  cards.js              # Animal image resolver
  numberImages.ts       # Number image resolver
  csvData.ts            # Bundled CSV data strings
  cloudinaryAudioMap.json # Dynamic Cloudinary public ID mapping
types/                  # TypeScript type definitions
  toddlerTypes.ts       # ToddlerCard, ToddlerCategory, LETTER_CARD_COLORS
utils/                  # Utilities
  progressTracker.ts    # AsyncStorage-based progress (card + tracing)
  RemoteLogger.ts       # Production error logging
hooks/                  # Custom React hooks
  useColorScheme.ts     # Theme detection
  useThemeColor.ts      # Theme color helper
constants/Colors.ts     # Theme color definitions
docs/                   # Reference documentation (NOT auto-loaded by Claude)
  ROADMAP.md            # Full master plan (Phases 0-4)
  SETUP.md              # Environment + Cloudinary setup guide
WORKFLOW.md             # Git branching + store submission workflow
```

## Key Concepts

### Product System
Products defined in `data/products.ts` with `componentType` routing:
- `'flashcards'` -> `/flashcards?product={id}` (swipeable deck)
- `'interactive'` -> custom route (toddler learning)
- `'mindfulness'` -> custom route (daily affirmations)
- `'game'` -> custom route (travel adventure, disabled)

5 products: Toddler Learning (72 cards), Multi-Set Master (500), Noun Flashcards (300), Travel & Places (45, disabled), Daily Affirmations (75)

### Toddler Categories
4 categories in `types/toddlerTypes.ts`:
- `fruits-colors` (11 cards) - fruit name + color
- `numbers-objects` (20 cards) - counting objects 1-20
- `animals-letters` (26 cards) - A-Z alphabet with animals
- `shapes` (15 cards) - geometric shapes

### Audio System
Priority: Cloudinary URL -> TTS fallback
- File naming: `{categoryId}_{cardId}_{audioType}.mp3`
- Audio types: `word`, `sentence`, `animal`, `animal_sentence`, `count`
- Auto-play sequence: front -> front-sentence -> back -> back-sentence -> next card
- Mapping: `audioAssets.ts` maps internal names to Cloudinary filenames

### Progress Tracking (AsyncStorage)
- Toddler: `toddler_progress_{categoryId}` (card index)
- Tracing: `tracing_{categoryId}` (JSON with per-card upper/lowercase status)
- Flashcards: `studykey_progress_{productId}` (card index)
- Last visited: `studykey_last_visited` (JSON {type, id, timestamp})

## Environment Setup
All credentials in `.env` (gitignored). See `docs/SETUP.md` for full guide.
- `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_CLOUD_NAME`
- `EXPO_PUBLIC_CLOUDINARY_API_KEY` / `CLOUDINARY_API_KEY`
- `EXPO_PUBLIC_CLOUDINARY_API_SECRET` / `CLOUDINARY_API_SECRET`

## Build Commands
```bash
yarn start              # Dev server
yarn android            # Run on Android
yarn build:preview      # EAS build (preview APK)
yarn build:production   # EAS production build (AAB)
yarn build:local-android # Local Gradle build
yarn upload-audio       # Upload audio to Cloudinary
```

## Critical Rules
1. **Environment Variables**: All credentials MUST use `.env` - never hardcode
2. **NativeWind classes** for new styling, StyleSheet only for computed/dynamic styles
3. **Preserve auto-play state machine** in toddler-category.tsx
4. **Never break audio cleanup** - always unloadAsync on unmount and back navigation
5. **Use refs alongside state** for async callback values (isAutoPlayingRef pattern)
6. **CSV data is bundled** in csvData.ts - no runtime file system access
7. **Font**: ComicSansMSBold loaded globally, `fontFamily: 'ComicSansMSBold'`
8. **Path alias**: Use `@/` imports for non-relative paths
9. **Haptics**: Use expo-haptics for all user interactions
10. **Error handling**: ErrorBoundary wraps root, RemoteLogger for production
11. **New Arch is OFF**: `newArchEnabled: false` in app.json

## Documentation Map
| File | Auto-loaded by Claude? | Purpose |
|---|---|---|
| `CLAUDE.md` | YES, always | Project identity, architecture, active plan |
| `.claude/rules/*.md` | YES, always | Coding patterns and conventions |
| `memory/MEMORY.md` | YES, always | Cross-session learnings (via Claude memory) |
| `.claude/plans/*.md` | NO, read on demand | Active implementation plans |
| `docs/ROADMAP.md` | NO | Full master plan (Phases 0-4) |
| `docs/SETUP.md` | NO | Environment + Cloudinary setup |
| `WORKFLOW.md` | NO | Git + store submission workflow |
