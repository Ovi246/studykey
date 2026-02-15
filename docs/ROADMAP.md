# StudyKey - Master Development Plan

## Current State Assessment

**What you have (MVP-near):**
- 4 toddler categories (fruits-colors, numbers-objects, animals-letters, shapes) with 72 cards
- Animated 2D cards with flip animations + 3D demo
- Audio system (local -> Cloudinary -> TTS fallback)
- Auto-play state machine for guided learning
- Letter/number tracing components
- Flashcard deck (animals, food) with swipe mechanics
- Basic progress tracking (card index in AsyncStorage)
- Product selection menu with 5 products (3 enabled)
- Daily Affirmations module

**What's missing for a real MVP launch:**
- No user accounts / onboarding
- No gamification (XP, streaks, progress rings)
- No learning paths or structured curriculum
- No spaced repetition or adaptive difficulty
- No companion character or personality
- No social features
- No offline-first architecture

---

## Phase 0: Pre-Launch MVP Polish (Weeks 1-3)
> Goal: Ship something usable to real users for feedback

### 0.1 Onboarding Flow
- Age gate screen (Toddler 2-5 / Kids 6-10 / Adult)
- Name input + avatar picker (simple, 6-8 preset avatars)
- Category interest selection
- Store profile in AsyncStorage (no backend yet)

### 0.2 Home Screen Redesign
- Replace current menu with a "Today's Learning" dashboard
- Daily goal card ("Learn 5 new words today!")
- Continue where you left off (already partially built)
- Category progress rings (circular progress indicators)

### 0.3 Session Completion
- Celebration screen after completing a category session
- Simple stats: "You learned 5 new words!" with confetti animation
- "Come back tomorrow" prompt

### 0.4 Basic Streak System
- Track daily opens in AsyncStorage
- Show streak count on home screen
- Simple streak freeze (1 free per week)
- Streak milestone celebrations (3, 7, 14, 30 days)

### 0.5 Polish & Bug Fixes
- Audio cleanup reliability
- Smooth transitions between screens
- Loading states and error handling
- App icon and splash screen

---

## Phase 1: Gamification Foundation (Weeks 4-8)
> Goal: Make learning addictive

### 1.1 XP System
- Earn XP for: completing cards (10 XP), finishing sessions (50 XP), perfect sessions (bonus 25 XP), tracing letters (15 XP)
- Daily XP goal (adjustable: casual 20 / regular 50 / serious 100)
- XP progress bar on home screen
- Weekly XP history graph

### 1.2 Companion Character (MVP version)
- **"Kiwi"** - a friendly bird character (or similar mascot)
- 5-6 emotional states: happy, encouraging, sleeping, celebrating, thinking, sad
- Shows up on home screen with contextual messages
- Reacts to streak milestones and session completion
- Simple Lottie or Reanimated animations
- NO complex AI - just state-based responses for now

### 1.3 Achievement Badges
- Category milestones: "Fruit Expert", "Number Ninja", "Animal Whisperer", "Shape Master"
- Streak achievements: "3-Day Streak", "Week Warrior", "Monthly Champion"
- Activity achievements: "First Word", "100 Words Learned", "Perfect Session"
- Badge gallery screen with locked/unlocked states

### 1.4 Learning Path (Structured Curriculum)
- Visual path/map showing progression (like Duolingo's tree/path)
- Units within each category (e.g., Fruits: Basic 5 -> Advanced 6 -> Review)
- Locked/unlocked units based on progress
- Review units every 3rd unit (spaced repetition lite)
- Star rating per unit (1-3 stars based on accuracy)

### 1.5 Progress Data Architecture
```
AsyncStorage keys:
  user_profile          -> {name, avatar, age_group, created_at}
  xp_daily_{date}       -> daily XP earned
  xp_total              -> cumulative XP
  streak_data           -> {current, longest, last_active, freezes_remaining}
  badges_unlocked       -> string[] of badge IDs
  learning_path_{cat}   -> {units: [{id, stars, completed, unlocked}]}
```

---

## Phase 2: Language Learning Core (Weeks 9-14)
> Goal: Pivot from "card viewer" to "language learning app"

### 2.1 Lesson Engine
- Structured lessons with 4 exercise types:
  1. **See & Learn** (current card flip - enhanced)
  2. **Listen & Choose** (hear audio, pick correct image from 4 options)
  3. **Match Pairs** (drag word to image, 4-6 pairs)
  4. **Spell It** (letter tiles to spell the word)
- Each lesson = 5-8 exercises mixed
- Immediate feedback (correct/incorrect with sound + haptic)
- Health/hearts system (3 hearts per lesson, wrong answer = -1 heart)

### 2.2 Spaced Repetition (SRS Lite)
- Track per-card confidence: new -> learning -> reviewing -> mastered
- Cards answered wrong come back sooner
- Review sessions auto-generated from "reviewing" cards
- Simple algorithm (not full SM-2, just interval buckets: 1d, 3d, 7d, 14d, 30d)

### 2.3 Word Bank
- Personal vocabulary tracker
- All words learned with mastery level indicator
- Tap to hear pronunciation
- Filter by category, mastery level
- Search functionality

### 2.4 Adult Language Content
- Vocabulary categories: Greetings, Numbers, Food, Travel, Family, Body, Weather
- Phrase builder exercises
- Context sentences with translations
- Cultural tips
- Multiple target languages (start with Spanish, expand later)

---

## Phase 3: Social & Retention (Weeks 15-20)
> Goal: Increase retention and create network effects

### 3.1 Backend Migration (Supabase/Firebase)
- User authentication (email + Google + Apple)
- Cloud progress sync
- Leaderboard data
- Push notifications

### 3.2 Leagues & Leaderboards
- Weekly leagues (Bronze -> Silver -> Gold -> Diamond)
- Top 10 promote, bottom 5 demote
- XP-based ranking
- League rewards (bonus XP, cosmetics)

### 3.3 Daily Challenges
- Rotating daily challenges: "Learn 3 animal names", "Perfect a tracing session"
- Bonus XP for completion
- Limited-time events (holiday themes, special categories)

### 3.4 Push Notifications
- Streak reminders ("Don't lose your 7-day streak!")
- Companion messages ("Kiwi misses you!")
- New content alerts
- Smart timing (learn user's typical session time)

### 3.5 Parent Dashboard (Toddler mode)
- Screen time tracking
- Learning progress reports
- Content settings
- Multiple child profiles

---

## Phase 4: Advanced Gamification (Weeks 21-28)
> Goal: Deep engagement and monetization readiness

### 4.1 Companion Evolution
- Kiwi evolves/grows with user progress (3-4 evolution stages)
- Customizable accessories (hats, colors) earned through achievements
- Companion animations become richer at higher levels
- Companion "talks" with encouraging messages based on context

### 4.2 Story Mode
- Narrative-driven learning paths
- Characters introduce vocabulary in context
- Mini-stories with comprehension questions
- Unlock story chapters through learning

### 4.3 Mini-Games
- Word puzzle games (crossword lite, word search)
- Speed quiz (timed vocabulary challenge)
- Memory match (flip cards to find pairs)
- Counting arcade (for toddlers)

### 4.4 Monetization Foundation
- Free tier: 1 lesson/day, basic categories, ads
- Premium: unlimited lessons, all categories, no ads, cosmetics
- In-app purchases: streak freezes, cosmetics, bonus content

---

## Claude Code Workflow & Automation Strategy

### Step 0: Project Documentation (Do This FIRST)
> From the video: Claude works best when given structured project docs upfront.

Create these 4 documents before coding any new phase:

```
docs/
  PRD.md              # Product Requirements Document
                      # - Project scope, target users, success metrics
                      # - Feature priorities (P0/P1/P2)
                      # - Non-functional requirements (performance, offline)

  architecture.md     # Technical Architecture
                      # - Data models, file structure, APIs
                      # - State management strategy
                      # - Audio/media pipeline
                      # - Navigation graph

  decisions.md        # Decision Log
                      # - Every architectural choice Claude makes
                      # - Rationale + alternatives considered
                      # - Reference for future sessions (prevents re-debating)

  features.json       # Token-Efficient Feature Tracker
                      # - All features in structured JSON
                      # - Completion criteria per feature
                      # - "passes" key for tracking implementation status
```

**features.json format:**
```json
{
  "features": [
    {
      "id": "onboarding",
      "phase": 0,
      "priority": "P0",
      "description": "Age gate + name + avatar + interests",
      "criteria": [
        "3 onboarding screens render correctly",
        "Profile saves to AsyncStorage",
        "Skip option available",
        "Navigates to home after completion"
      ],
      "passes": {
        "implemented": false,
        "tested": false,
        "reviewed": false
      },
      "dependencies": [],
      "files": ["app/onboarding.tsx", "utils/userProfile.ts"]
    }
  ]
}
```
> Why JSON? It's token-efficient - Claude can scan features.json to know project status without reading every file.

### Step 1: User Stories (Before Implementation)
> From the video: Write user stories BEFORE building. They become acceptance tests.

```
docs/stories/
  toddler-first-session.md    # "As a parent, I open the app for my 3-year-old..."
  adult-daily-practice.md     # "As an adult learner, I open the app for my daily lesson..."
  streak-recovery.md          # "As a user who missed a day, I see my streak is at risk..."
  companion-interaction.md    # "As a toddler user, I see Kiwi celebrating my progress..."
  lesson-completion.md        # "As a user finishing a lesson, I see my XP increase..."
```

Each story contains:
- **Optimal path** (happy path the agent implements first)
- **Edge cases** (what if audio fails? what if offline?)
- **Acceptance criteria** (testable conditions)
- **Priority** (P0 = must ship, P1 = should ship, P2 = nice to have)

### Project Structure for Scale

```
.claude/
  commands/              # Slash commands for repeated tasks
    new-screen.md        # /new-screen - scaffold a new Expo Router screen
    new-component.md     # /new-component - scaffold a component
    add-category.md      # /add-category - add toddler category checklist
    review-pr.md         # /review-pr - code review checklist
    test-audio.md        # /test-audio - audio system testing
    deploy.md            # /deploy - EAS build + submit
    predict-failures.md  # /predict-failures - ask Claude to find potential failure points
    fact-check.md        # /fact-check - adversarial review of implementation

  settings.json          # Permission & behavior settings

  rules/                 # Already have these - keep expanding
    react-native-expo.md
    project-patterns.md
    codegraphcontext-mcp.md
    token-optimization.md
    gamification.md       # NEW: XP/streak/badge rules
    lesson-engine.md      # NEW: Exercise type patterns

docs/                    # Project documentation (NEW)
  PRD.md
  architecture.md
  decisions.md
  features.json
  stories/               # User stories for acceptance testing
```

### Workflow 1: Explore -> Plan -> Code -> Commit
**When to use:** New features, architectural changes
```
1. Ask Claude to explore the codebase (uses CodeGraphContext)
2. Enter /plan mode - Claude designs approach
3. Review plan, approve
4. Claude implements with task tracking
5. /commit when done
6. Update features.json "passes" status
7. Update decisions.md if architectural choices were made
```

### Workflow 2: Test-Driven Development
**When to use:** Lesson engine, SRS algorithm, progress tracking
```
1. Write test specs first (describe expected behavior)
2. Claude implements to pass tests
3. Hooks BLOCK Claude from modifying test files (exit code 2)
4. Iterate until all tests pass
```

### Workflow 3: Visual Iteration
**When to use:** UI components, animations, screens
```
1. Describe the UI or provide a reference screenshot
2. Claude implements
3. Screenshot the result on device (or use agent browser)
4. Feed screenshot back to Claude for adjustments
5. Iterate until pixel-perfect
```

### Workflow 4: Adversarial Agent Pattern (NEW)
**When to use:** Complex features, research, critical code paths
```
1. Agent A implements the feature
2. Agent B reviews against user stories + acceptance criteria
3. Agent B reports issues back
4. Agent A fixes issues
5. Repeat until Agent B approves
```
> From the video: "One agent dedicated to calling out the other on wrong information."
> Use this for: lesson engine logic, SRS algorithm, progress tracking, any data-sensitive code.

### Workflow 5: Predictive Failure Analysis (NEW)
**When to use:** Before any release or after completing a phase
```
Prompt: "Review the entire implementation of [feature]. Identify areas where
the app could fail that our testing hasn't caught. Look for: race conditions,
edge cases, memory leaks, audio cleanup issues, state inconsistencies,
accessibility gaps, and offline failure modes."
```
> From the video: Found 18 production-critical issues that passed all other testing layers.
> Create a /predict-failures slash command for this.

### Token Optimization (Pro Plan Strategy)

Since you're on Pro (not Max), token conservation is critical:

1. **CLAUDE.md is your best friend** - Keep it comprehensive so Claude doesn't need to re-explore every session
2. **CodeGraphContext** - Query the graph before reading files (saves massive tokens)
3. **Slash commands** - Reusable prompts save tokens vs. re-explaining
4. **Focused sessions** - One feature per session, not "fix everything"
5. **Selective file reading** - Use offsets for large files (toddler-category.tsx)
6. **Background agents** - Delegate research to subagents to keep main context clean
7. **Incremental CLAUDE.md updates** - After each major feature, update docs so next session starts faster
8. **features.json** - Claude reads one JSON file to know full project status (NEW)
9. **MCP CLI mode** - Enable experimental MCP CLI flag to eliminate MCP tool schema bloat from context (saves ~2.8k tokens per session) (NEW)
10. **`/insights` command** - Run periodically to analyze past sessions and import tips into CLAUDE.md (NEW)

### MCP CLI Mode (Context Saver) (NEW)
> From the video: MCP tools bloat context. MCP CLI mode loads tools on-demand via bash instead.

```json
// In settings, set experimental MCP CLI flag
// Instead of all 21 MCP tool schemas loading into context (~2.8k tokens),
// Claude calls them via `mcp cli info` and `mcp cli call` through bash
// Tools load ONLY when needed, saving context for actual code work
```
> This is especially important on Pro plan where you want every token for code, not tool schemas.

### Hooks for Safety (Enhanced) (NEW)

```json
// .claude/settings.json hooks
{
  "hooks": {
    "PreToolUse": [
      {
        // PROTECT TEST FILES from modification (exit code 2 = block)
        // From the video: Claude modifies tests when it can't pass them
        "matcher": "Edit|Write",
        "command": "python .claude/hooks/protect-tests.py \"$FILE_PATH\"",
        "description": "Block modifications to test files"
      },
      {
        // PROTECT critical config files
        "matcher": "Edit|Write",
        "command": "python .claude/hooks/protect-config.py \"$FILE_PATH\"",
        "description": "Block modifications to app.json, tsconfig, etc."
      }
    ],
    "PostToolUse": [
      {
        // AUTO-UPDATE features.json after successful implementation
        "matcher": "Bash",
        "command": "echo 'Remember to update features.json passes status'",
        "description": "Remind to track feature completion"
      }
    ]
  }
}
```

**Hook exit codes:**
- `0` = success, proceed
- `2` = BLOCK the action, Claude gets error message and self-corrects
- Any other code = non-blocking warning (shown in verbose mode)

### Git Workflow: Worktrees, NOT Branches (UPDATED)
> From the video: Branches share working directory = conflicts. Worktrees don't.

```
studykey/                  # Main worktree (main branch)
studykey-onboarding/       # git worktree add ../studykey-onboarding feat/onboarding
studykey-xp-system/        # git worktree add ../studykey-xp-system feat/xp-system
studykey-companion/        # git worktree add ../studykey-companion feat/companion
```

**Why worktrees over branches:**
- Each worktree = separate directory = separate Claude Code session
- No file conflicts between parallel agents
- Merge output after all features complete
- Agents can work on overlapping files without stepping on each other

**Workflow:**
```bash
# Create worktrees for parallel features
git worktree add ../studykey-onboarding -b feat/onboarding
git worktree add ../studykey-xp-system -b feat/xp-system

# Run separate Claude sessions in each worktree
# (one terminal tab per worktree)

# After features are complete, merge
git merge feat/onboarding
git merge feat/xp-system

# Clean up
git worktree remove ../studykey-onboarding
```

> Use this for Phase 1 where XP system, companion, badges, and learning path are independent features.

### MCP Servers to Consider

1. **CodeGraphContext** (already have) - Code navigation
2. **Context7 MCP** (NEW, HIGH PRIORITY) - Fetches latest docs for Expo, NativeWind, Reanimated, etc. Prevents errors from outdated API usage. Install: `claude mcp add context7 npx @context7/mcp`
3. **Agent Browser (Versil)** (NEW) - CLI tool for visual testing. Uses accessibility tree (~200-400 tokens vs full DOM thousands). Best for testing React Native web preview
4. **Puppeteer MCP** (NEW) - Browser testing in isolated browser (doesn't touch your sessions)
5. **Playwright MCP** - Alternative visual testing
6. **Memory MCP** - Persistent context across sessions (alternative to CLAUDE.md memory)
7. **Supabase MCP** (Phase 3) - Direct database operations

**Priority order for setup:**
1. Context7 (immediate - prevents API errors)
2. Agent Browser (Phase 1 - when UI gets complex)
3. Supabase (Phase 3 - when backend is needed)

### Self-Improvement Loop (NEW)
> From the video: Use `/insights` to analyze past sessions and improve over time.

```
Monthly workflow:
1. Run `/insights` to analyze past Claude Code sessions
2. Review the friction points and failed approaches
3. Import actionable tips into CLAUDE.md or .claude/rules/
4. Update slash commands based on patterns you repeat
5. Refine hooks based on mistakes Claude kept making
```

This creates a **compounding improvement cycle** - each month your Claude Code setup gets smarter and makes fewer errors.

---

## Competitive Inspiration (What to Borrow, Not Copy)

### From Duolingo
- **Borrow:** Streak psychology, XP as universal currency, league competition, daily goals
- **Don't copy:** Exact UI layout, Duo the owl, hearts system exactly
- **Your twist:** Focus on toddler-age-appropriate simplicity + adult language learning in one app

### From Khan Academy Kids
- **Borrow:** Age-appropriate exploration, no-pressure learning, colorful character guides
- **Your twist:** Gamification layer they lack, structured curriculum paths

### From Memrise
- **Borrow:** Spaced repetition, "speed review" mode, video/audio from native speakers
- **Don't copy:** Their specific SRS algorithm
- **Your twist:** Multi-sensory (tracing + audio + visual) which they don't have

### From Lingokids
- **Borrow:** Play-based learning for kids, mini-games variety, parent dashboard
- **Your twist:** Grows with the child into adult content, companion character narrative

### Your Unique Value Proposition
**"The only language app that grows from toddler to adult with a companion that evolves with you"**
- Ages 2-5: Sensory learning (tracing, sounds, colors, counting)
- Ages 6-10: Gamified vocabulary building + mini-games
- Ages 11+/Adult: Structured language courses with SRS
- Kiwi companion evolves through all stages

---

## Immediate Next Steps (This Week)

### Day 1-2: Foundation Setup (Do BEFORE any coding)
1. **Write PRD.md** - Have Claude generate it from a prompt describing StudyKey's vision
2. **Write architecture.md** - Document current architecture + planned changes
3. **Create features.json** - List all Phase 0 features with completion criteria
4. **Write 3-5 user stories** for Phase 0 features
5. **Install Context7 MCP** - `claude mcp add context7 npx @context7/mcp`
6. **Set up hooks** - Protect test files and critical configs (exit code 2)
7. **Create slash commands** - /new-screen, /new-component, /predict-failures

### Day 3-5: Phase 0 Implementation
8. **Create git worktrees** for parallel Phase 0 features
9. **Create onboarding flow** (3 screens: age, name, interests)
10. **Add daily streak tracking** to AsyncStorage
11. **Design home screen dashboard** with progress rings
12. **Create session completion celebration** screen

### End of Week: Review
13. **Run /predict-failures** on all new code
14. **Update features.json** passes status
15. **Update decisions.md** with choices made
16. **Run /insights** to check session efficiency

---

## Key Metrics to Track Post-Launch

- DAU/MAU ratio (target: 25%+)
- Average session length (target: 5-8 min toddler, 10-15 min adult)
- Day 1/7/30 retention
- Streak maintenance rate
- Cards mastered per session
- Most/least popular categories
