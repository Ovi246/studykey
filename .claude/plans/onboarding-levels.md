# StudyKey: Onboarding, Levels & Content Organization Plan

## Context

StudyKey currently has no onboarding, no user profiles, no level system, and no content personalization. Users go straight to a menu and pick content linearly. With 3 new Spanish-English language categories coming (Multi-Set Master 500 cards, Noun Cards 300 cards, Travel 45 cards), we need to organize content into a structured learning path that works for all three user groups: parents setting up for toddlers, kids, and adult learners.

**User asked:** "Do I have to set up different scenarios for different people?"
**Answer:** No. ONE app, ONE codebase. A `UserProfile` stored locally drives all personalization through simple content filtering and conditional UI rendering.

---

## How Personalization Works (No Separate Scenarios)

The onboarding creates a `UserProfile` with 4 fields: `learnerType`, `ageRange`, `learningGoal`, `experienceLevel`. These drive everything:

| Profile Example | Home Screen Shows | UI Mode | Default Content |
|---|---|---|---|
| Child, age 2-5, alphabet | Toddler categories only, big colorful cards | Kid (large buttons, Comic Sans, more emojis) | fruits, shapes, animals-letters, numbers |
| Child, age 6-8, spanish | Toddler + beginner flashcards | Kid | Everything except Affirmations |
| Adult, beginner, spanish | All content, adult layout | Adult (clean, information-dense) | Spanish vocabulary + Travel |
| Adult, advanced, everything | All content | Adult | Multi-Set Master prioritized |

The filtering is just: `products.filter(p => age >= p.minAge && p.targetGoals.includes(profile.goal))` — no "different scenarios", just data-driven filtering.

---

## Level System Design

### Mixed Approach: First 2 levels open, rest locked

Each category is divided into levels. Complete a level (view all cards) to unlock the next. Stars track mastery:
- 1 star = seen all cards once
- 2 stars = completed level twice
- 3 stars = completed 3+ times (mastered)

### Level Breakdown

| Category | Total Cards | Cards/Level | Levels | Initially Open |
|---|---|---|---|---|
| fruits-colors | 11 | 5-6 | 2 | 2 (all open) |
| numbers-objects | 20 | 5 | 4 | 2 |
| animals-letters | 26 | 5-6 | 5 | 2 |
| shapes | 15 | 5 | 3 | 2 |
| Multi-Set Master | 500 | 20 | 25 | 2 |
| Noun Flashcards | 300 | 20 | 15 | 2 |
| Travel & Places | 45 | 15 | 3 | 2 |
| Daily Affirmations | 75 | N/A | N/A | All open (no levels) |

Levels are computed from `totalCards / cardsPerLevel` — adding more cards auto-creates new levels.

---

## Onboarding Flow (4 Steps)

```
Step 1: "Who's learning?"  →  👶 Child  |  🧑 Adult
Step 2: "How old?"         →  Age range picker (kid-friendly icons or dropdown)
Step 3: "What to learn?"   →  🔤 Alphabet  |  🇪🇸 Spanish  |  🔢 Numbers  |  📚 Everything
Step 4: "Experience?"      →  🌱 Beginner  |  📖 Some knowledge  |  🚀 Advanced
→ Creates UserProfile → saves to AsyncStorage → redirects to personalized Home
```

Each step is a single tap. "Skip" button on every step creates a default profile. Total: ~10 seconds.

---

## New Screen Flow

```
app/index.tsx (entry point)
  ├── No profile? → /onboarding (4-step wizard)
  └── Has profile? → /home (personalized)

app/home.tsx (NEW - personalized home)
  ├── "Continue" → resume last level
  ├── Recommended next lesson
  ├── Content grid filtered by profile
  └── Profile switcher (long-press for parent access)

app/level-select.tsx (NEW - level grid within a category)
  ├── Grid of level cards with stars + lock icons
  ├── Tap unlocked level → learning screen with levelNumber param
  └── Back → home

app/toddler-category.tsx (MODIFIED - accepts optional levelNumber)
  ├── levelNumber provided → loads only that level's cards
  ├── No levelNumber → loads all cards (backward compat)
  └── On completion → star award + unlock next level

app/flashcards.tsx (MODIFIED - accepts optional levelNumber)
  └── Same pattern as toddler-category

app/profile-select.tsx (NEW - switch profiles)
app/settings.tsx (NEW - edit profile, manage downloads, reset progress)
```

---

## Implementation Phases

### Phase 1: Foundation — Types + Profile Storage
**New files:**
- `types/profileTypes.ts` — UserProfile, ProfileStore, LearnerType, AgeRange, LearningGoal, ExperienceLevel, UIMode
- `types/levelTypes.ts` — LevelDefinition, LevelProgress, CategoryLevelConfig, CategoryLevelProgress, ContentTier
- `utils/profileManager.ts` — AsyncStorage CRUD for profiles (create/read/update/switch/delete)
- `hooks/useProfile.ts` — React hook providing active profile + switch function

### Phase 2: Onboarding UI
**New files:**
- `components/OnboardingStep.tsx` — Reusable step with title, options grid, skip button
- `components/ProfileAvatar.tsx` — Emoji avatar picker in colored circle
- `app/onboarding.tsx` — 4-step wizard screen

**Modified files:**
- `app/index.tsx` — Add onboarding check: if no profile → redirect to `/onboarding`
- `app/_layout.tsx` — Register `onboarding`, `home`, `level-select`, `profile-select`, `settings` screens

### Phase 3: Level System Core
**New files:**
- `data/levelDefinitions.ts` — `generateLevels()` function + pre-computed configs for all categories
- `data/contentConfig.ts` — Content metadata (tier, minAge, maxAge, targetGoals per product)
- `utils/levelManager.ts` — Level progress tracking, star calculation, unlock logic
- `hooks/useLevels.ts` — React hook for level state

**Modified files:**
- `data/products.ts` — Add `tier`, `minAge`, `maxAge`, `targetLearnerTypes`, `targetGoals`, `cardsPerLevel`, `initialUnlockedLevels` to ProductConfig + each product
- `types/toddlerTypes.ts` — Add optional `tier`, `cardsPerLevel`, `initialUnlockedLevels` to ToddlerCategory

### Phase 4: Level Selection UI
**New files:**
- `components/StarRating.tsx` — 1-3 star display
- `components/LevelCard.tsx` — Level card with lock/stars/progress bar
- `app/level-select.tsx` — Level grid screen

**Modified files:**
- `app/toddler-learning.tsx` — Navigate to `/level-select` instead of directly to `/toddler-category`

### Phase 5: Learning Screen Integration
**Modified files:**
- `app/toddler-category.tsx` — Accept optional `levelNumber` param, load level-scoped cards, level completion detection + star award modal
- `app/flashcards.tsx` — Same pattern: optional `levelNumber`, level-scoped card range, completion
- `utils/progressTracker.ts` — Add `saveLevelProgress`, `loadLevelProgress`, `getLevelStars` alongside existing methods. Add migration from old flat index to new level format.

### Phase 6: Personalized Home
**New files:**
- `utils/contentFilter.ts` — Filter products by profile (age, goals, learner type)
- `hooks/useContentRecommendations.ts` — Next lesson recommendation logic
- `app/home.tsx` — Personalized home screen (recommended lesson, resume, filtered grid)

### Phase 7: Profile Management
**New files:**
- `app/profile-select.tsx` — Profile switcher (long-press parental gate for kid mode)
- `app/settings.tsx` — Edit profile, manage downloads, reset progress

### Phase 8: Polish
- Migration logic: convert old `toddler_progress_*` and `studykey_progress_*` to new level format
- Kid/Adult UI mode conditional rendering across screens
- Update `menu.tsx` with star progress per product

---

## Storage Schema

### New Keys
```
studykey_profiles                           → JSON ProfileStore { activeProfileId, profiles[], onboardingComplete }
level_progress_{profileId}_{categoryId}     → JSON CategoryLevelProgress
profile_settings_{profileId}                → JSON { soundEnabled, notifications }
```

### Existing Keys (preserved, NOT removed)
```
toddler_progress_{categoryId}               → card index (backward compat)
tracing_{categoryId}                         → JSON tracing progress
studykey_progress_{productId}                → card index (backward compat)
studykey_last_visited                        → JSON {type, id, timestamp}
```

Both old and new keys are written simultaneously during the transition period.

---

## Future-Proofing

- `UserProfile.id` is a client-generated UUID — maps directly to a future backend user ID
- `UserProfile.isPremium` is ready for paywall (default `false`)
- `LevelDefinition.isFree` marks which levels are free vs premium — monetization is a data change, not code
- `ContentTier` on products enables marking entire products as premium
- `profileManager.ts` can become a thin adapter switching between AsyncStorage and API calls when backend is added
- Level progress structure supports future spaced repetition (has `timesCompleted`, `lastAccessedAt`, `bestTime`)

---

## Verification Plan

1. **Onboarding**: Fresh install → should redirect to onboarding → complete 4 steps → arrive at personalized home
2. **Content filtering**: Create child 2-5 profile → home should show only toddler content. Create adult profile → all content visible
3. **Level system**: Open fruits-colors → level-select shows 2 levels unlocked → complete level 1 → level 2 already open → verify stars
4. **Locked levels**: Open animals-letters → levels 3-5 should be locked → complete level 2 → level 3 unlocks
5. **Backward compat**: Navigate directly to `/toddler-category?categoryId=fruits-colors` (no levelNumber) → should load all cards as before
6. **Migration**: User with existing progress → update app → old progress converted to level progress → no data lost
7. **Profile switching**: Create 2 profiles → progress is separate → switching profiles shows different progress
