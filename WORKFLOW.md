# StudyKey - Complete Development & Deployment Workflow

> Solo developer workflow covering Git, GitHub, EAS Build, and Store Submission.

---

## Table of Contents

1. [Git & GitHub Workflow](#1-git--github-workflow)
2. [Branch Strategy](#2-branch-strategy)
3. [Daily Development Workflow](#3-daily-development-workflow)
4. [Store Requirements](#4-store-requirements)
5. [EAS Build & Submit Setup](#5-eas-build--submit-setup)
6. [First Store Submission](#6-first-store-submission)
7. [Future Updates Workflow](#7-future-updates-workflow)
8. [OTA Updates (No Store Review)](#8-ota-updates-no-store-review)
9. [Version Strategy](#9-version-strategy)
10. [Useful Commands Cheatsheet](#10-useful-commands-cheatsheet)
11. [Checklist: Before Every Release](#11-checklist-before-every-release)

---

## 1. Git & GitHub Workflow

### Git Basics for Solo Dev

Git tracks every change you make. Think of it as unlimited undo with labels.

**Key concepts:**
- **Commit** = a snapshot of your code at a point in time
- **Branch** = a separate line of development (like a parallel universe of your code)
- **Merge** = combining one branch into another
- **Push** = upload your commits to GitHub
- **Pull** = download latest changes from GitHub
- **Stash** = temporarily save uncommitted changes

### Setting Up (One-Time)

```bash
# Verify your git config
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"

# Verify remote is set (already done)
git remote -v
# Should show: origin https://github.com/Ovi246/studykey.git
```

---

## 2. Branch Strategy

For solo development, use a **simple 3-branch model**:

```
main (production)          ← Store releases live here. Always stable.
  │
  ├── develop              ← Daily work happens here. Merged to main for releases.
  │     │
  │     ├── feature/xxx    ← Optional: for big features that take multiple days.
  │     ├── fix/xxx        ← Optional: for bug fixes.
  │     └── ...
```

### Branch Rules

| Branch | Purpose | Who pushes | When to merge |
|--------|---------|------------|---------------|
| `main` | Production-ready code | Only merge from `develop` | When ready to release to stores |
| `develop` | Active development | You, daily | Merge to `main` for releases |
| `feature/*` | Big features | You | Merge to `develop` when feature is complete |
| `fix/*` | Bug fixes | You | Merge to `develop` when fixed |

### Initial Setup (Run Once)

```bash
# Create develop branch from main
git checkout -b develop
git push -u origin develop

# Now 'develop' is your daily working branch
```

### Why Not Just Use Main?

- `main` stays clean = you can always build a production release from it
- If you break something on `develop`, `main` is unaffected
- Store submissions always come from `main` = predictable, stable
- You can work on new features while a store review is pending

---

## 3. Daily Development Workflow

### Starting Work

```bash
# Make sure you're on develop
git checkout develop

# Pull latest (good habit, especially if you code on multiple machines)
git pull origin develop
```

### Working on a Small Change (Bug Fix, Minor Tweak)

```bash
# Work directly on develop for small changes
# ... make your changes ...

# See what changed
git status
git diff

# Stage specific files (don't use 'git add .' blindly)
git add app/toddler-category.tsx
git add components/Animated3DCard.tsx

# Commit with a clear message
git commit -m "fix: audio not stopping on back navigation"

# Push to GitHub
git push origin develop
```

### Working on a Big Feature (Multi-Day Work)

```bash
# Create a feature branch from develop
git checkout develop
git checkout -b feature/shapes-category

# ... work on it over multiple days, committing as you go ...
git add .
git commit -m "feat: add shapes data and card component"
# ... next day ...
git commit -m "feat: add shapes audio integration"
# ... next day ...
git commit -m "feat: shapes category complete with tracing"

# Push feature branch to GitHub (backup)
git push -u origin feature/shapes-category

# When the feature is done, merge back to develop
git checkout develop
git pull origin develop
git merge feature/shapes-category
git push origin develop

# Delete the feature branch (cleanup)
git branch -d feature/shapes-category
git push origin --delete feature/shapes-category
```

### Commit Message Convention

Use prefixes so your git history is readable:

```
feat:     new feature          → feat: add shapes category
fix:      bug fix              → fix: audio cleanup on unmount
refactor: code restructure     → refactor: extract audio logic to hook
style:    UI/styling changes   → style: update card border radius
chore:    maintenance/config   → chore: update expo SDK to 54
docs:     documentation        → docs: add setup instructions
perf:     performance          → perf: lazy load category images
```

### Undoing Mistakes

```bash
# Undo last commit but keep changes (typo in commit, forgot a file)
git reset --soft HEAD~1

# Discard all uncommitted changes in a specific file
git checkout -- app/toddler-category.tsx

# Stash changes temporarily (need to switch branches but not ready to commit)
git stash
git checkout other-branch
# ... do stuff ...
git checkout develop
git stash pop    # restore your changes

# View stash list
git stash list
```

---

## 4. Store Requirements

### Google Play Store

| Requirement | Status | Action |
|---|---|---|
| Developer account ($25 one-time) | Needed | [play.google.com/console](https://play.google.com/console) |
| App bundle (AAB) | Ready | eas.json production profile = `app-bundle` |
| Package name `com.studykey.app` | Done | Set in app.json |
| App icon 512x512 PNG | Verify | Check `assets/images/icon.png` is 512x512+ |
| Feature graphic 1024x500 PNG | Missing | Create a promotional banner image |
| Phone screenshots (16:9 or 9:16) | Missing | Min 2, max 8 screenshots |
| 7-inch tablet screenshots | Missing | Required if `supportsTablet: true` |
| 10-inch tablet screenshots | Missing | Optional but recommended |
| Short description (80 chars max) | Missing | One-liner for store listing |
| Full description (4000 chars max) | Missing | Detailed store description |
| Privacy policy URL | Missing | **Required** - public URL |
| Content rating (IARC questionnaire) | Missing | Fill in Play Console |
| Target audience declaration | Missing | Select **"Mixed audience"** (children AND adults) |
| Data safety form | Missing | Declare data collection practices |
| App category | Missing | Education → Educational |
| App signing key | Auto | EAS + Google Play App Signing handles this |

### Apple App Store

| Requirement | Status | Action |
|---|---|---|
| Apple Developer Program ($99/year) | Needed | [developer.apple.com](https://developer.apple.com) |
| Bundle ID `com.studykey.app` | Done | Set in app.json |
| App icon 1024x1024 (NO transparency) | Verify | iOS rejects icons with alpha channel |
| iPhone 6.7" screenshots (1290x2796) | Missing | iPhone 15 Pro Max size |
| iPhone 6.5" screenshots (1284x2778) | Missing | iPhone 14 Plus size |
| iPhone 5.5" screenshots (1242x2208) | Missing | iPhone 8 Plus size |
| iPad Pro 12.9" screenshots | Missing | Required since `supportsTablet: true` |
| App description | Missing | Same as Play Store works |
| Keywords (100 chars total) | Missing | Comma-separated search keywords |
| Privacy policy URL | Missing | Same URL as Play Store |
| App privacy "nutrition labels" | Missing | Fill in App Store Connect |
| Age rating | Missing | 4+ (suitable for all ages, not kids-only) |
| `ITSAppUsesNonExemptEncryption` | Done | Already set to `false` in app.json |
| Support URL | Missing | Can be your GitHub repo or website |

### Mixed Audience App Compliance (Both Stores)

StudyKey targets **both children (toddler learning) and adults (flashcards, mindfulness)**. Both stores support this as a **"Mixed Audience"** app, which is the correct category.

#### Google Play: Mixed Audience Apps

When you select "Mixed audience" in Play Console target audience:

- **You DON'T need to join the "Designed for Families" program** (that's only for kids-only apps)
- You MUST still comply with **Families Policy when serving children** (the toddler sections)
- You MUST implement a **neutral age screen** (age gate) at app entry so Google knows whether a child or adult is using it
- When a child is detected (under 13): no personalized ads, no third-party tracking
- When an adult is detected: standard rules apply
- Privacy policy must mention that children may use parts of the app
- Permissions like `RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE` will still be reviewed - justify their use

**Practical approach:** If your app does NOT collect any personal data and has NO ads, compliance is much simpler. StudyKey currently stores data only locally (AsyncStorage), which is ideal.

#### Apple App Store: General Education App

- You do **NOT** need to select "Made for Kids" category (that's for kids-only apps)
- Select **"Education"** as primary category
- Age rating: **4+** (means "suitable for ages 4 and up" = everyone)
- Since you're NOT in the Kids category, you have fewer restrictions
- You still need to comply with **COPPA** if children can use the app
- No special parental gate required (that's only for Kids category apps)
- Standard App Review process (not the stricter kids review)

#### Privacy Policy Must Include

- What data the app collects (currently: local-only AsyncStorage, no server)
- That portions of the app are designed for young children
- COPPA compliance statement (since children can use it)
- That no personal data is collected from children
- Contact information
- Data retention and deletion policy

#### Why Mixed Audience Is Better Than Kids-Only

| | Kids-Only | Mixed Audience (Your App) |
|---|---|---|
| Google Families Program | Required | Not required |
| Apple Kids Category | Required | Not required |
| Age gate required | No (assumed all kids) | Yes (Google) / No (Apple) |
| Ads allowed | No personalized ads ever | Personalized for adults, restricted for kids |
| Review strictness | Strictest | Standard (with some kids compliance) |
| Store reach | Kids section only | Full store + education category |
| Data collection | Severely limited | Standard for adults, limited for kids |

---

## 5. EAS Build & Submit Setup

### Update EAS CLI (Do This First)

```bash
npm install -g eas-cli
```

### Configure Automated Store Submission

Update `eas.json` submit section:

```jsonc
{
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./google-service-account.json",
        "track": "internal"    // Start with internal testing
      },
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "YOUR_APP_STORE_CONNECT_APP_ID",
        "appleTeamId": "YOUR_TEAM_ID"
      }
    }
  }
}
```

### Google Service Account Setup (For Automated Android Submission)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project (or use existing)
3. Enable **Google Play Android Developer API**
4. Go to **IAM & Admin → Service Accounts**
5. Create service account → download JSON key
6. Save as `google-service-account.json` in project root
7. **Add to .gitignore** (never commit credentials!)
8. In Google Play Console → **Users & permissions** → Invite the service account email
9. Grant **"Release manager"** role

### Fix .gitignore (Important)

Add these to `.gitignore`:

```gitignore
# Google Service Account (NEVER commit)
google-service-account.json

# Keep store assets out of git (optional, they're large)
# store-assets/
```

**Also: Remove `yarn.lock` from .gitignore!** Lock files should be committed for reproducible builds. This ensures everyone (and EAS cloud) installs the exact same dependency versions.

---

## 6. First Store Submission

### Step-by-Step: Google Play

```bash
# 1. Make sure main is up to date
git checkout main
git merge develop
git push origin main

# 2. Build production AAB
eas build --platform android --profile production

# 3a. Auto-submit (if service account configured)
eas submit --platform android --profile production

# 3b. OR manual upload:
#     - Download the .aab from Expo dashboard
#     - Upload to Play Console → Production → Create new release
#     - Upload the .aab file

# 4. In Play Console:
#     - Fill store listing, screenshots, descriptions
#     - Complete content rating questionnaire
#     - Complete data safety form
#     - Set pricing & distribution
#     - Submit for review

# 5. First review takes 1-7 days (can be longer for kids apps)
```

### Step-by-Step: Apple App Store

```bash
# 1. Make sure main is up to date (same as above)
git checkout main
git merge develop
git push origin main

# 2. Build production IPA
eas build --platform ios --profile production
# EAS will ask to create certificates on first build - say yes

# 3a. Auto-submit
eas submit --platform ios --profile production

# 3b. OR use Transporter app on Mac to upload

# 4. In App Store Connect:
#     - Fill app information, screenshots, descriptions
#     - Set age rating, privacy details
#     - Select the build
#     - Submit for review

# 5. First review takes 1-3 days (can be longer for kids apps)
```

### Build + Submit in One Command

```bash
# Android
eas build --platform android --profile production --auto-submit

# iOS
eas build --platform ios --profile production --auto-submit

# Both
eas build --platform all --profile production --auto-submit
```

---

## 7. Future Updates Workflow

### Full Release (Native Changes)

Use this when you: add/remove packages, change app.json native config, update Expo SDK, change permissions, or want a new store version.

```bash
# 1. Finish your work on develop
git checkout develop
# ... make changes, commit, test ...

# 2. Merge to main
git checkout main
git pull origin main
git merge develop

# 3. Bump version in app.json
#    - "version": "1.0.3" → "1.1.0"  (or "1.0.4" for patches)
#    - android.versionCode: 5 → 6     (MUST increment for every Play Store upload)

# 4. Commit the version bump
git add app.json
git commit -m "chore: bump version to 1.1.0 (versionCode 6)"
git push origin main

# 5. Tag the release
git tag v1.1.0
git push origin v1.1.0

# 6. Build & submit
eas build --platform all --profile production --auto-submit

# 7. Go back to develop and sync
git checkout develop
git merge main
git push origin develop
```

### Hotfix (Urgent Production Bug)

```bash
# 1. Branch from main (not develop)
git checkout main
git checkout -b fix/critical-audio-crash

# 2. Fix the bug, commit
git add .
git commit -m "fix: crash when audio file missing"

# 3. Merge to main
git checkout main
git merge fix/critical-audio-crash

# 4. Bump patch version + versionCode
# "version": "1.1.0" → "1.1.1", versionCode: 6 → 7
git add app.json
git commit -m "chore: bump version to 1.1.1 (versionCode 7)"
git push origin main
git tag v1.1.1
git push origin v1.1.1

# 5. Build & submit
eas build --platform all --profile production --auto-submit

# 6. Merge fix back to develop so it's not lost
git checkout develop
git merge main
git push origin develop

# 7. Cleanup
git branch -d fix/critical-audio-crash
```

---

## 8. OTA Updates (No Store Review)

**OTA (Over-The-Air) updates** push JS/TS changes directly to users' devices without going through store review. This is Expo's killer feature.

### What Can Be OTA Updated
- UI changes (styles, layouts, new screens)
- Bug fixes in TypeScript/JavaScript
- New card data, categories (if no new native modules)
- Text, image URL, and content changes

### What Cannot Be OTA Updated (Needs Full Build)
- Adding/removing native packages (e.g., new expo-* module)
- Changing app.json native config (permissions, icons, splash)
- Updating Expo SDK version
- Changing native code (android/, ios/)

### One-Time Setup

```bash
# Install expo-updates
npx expo install expo-updates

# Configure EAS Update
eas update:configure

# This will modify app.json to add update config
# Commit the changes
git add .
git commit -m "chore: configure EAS Update for OTA"
```

### Publishing an OTA Update

```bash
# From develop branch (after testing)
git checkout develop

# Push update to the production channel
eas update --branch production --message "fix: card flip animation glitch"

# Users will get the update next time they open the app
```

### OTA Update Workflow

```
Small JS fix → test on develop → eas update --branch production
                                   ↓
                              Users get update automatically
                              (no store review, instant)
```

---

## 9. Version Strategy

### Semantic Versioning (semver)

```
MAJOR.MINOR.PATCH → 1.2.3

MAJOR (1.x.x) → Breaking changes, complete redesigns
MINOR (x.1.x) → New features, new categories, new screens
PATCH (x.x.1) → Bug fixes, small tweaks, content updates
```

### Version Fields

| Field | Where | Rule |
|---|---|---|
| `expo.version` | app.json | Semver shown to users in store |
| `android.versionCode` | app.json | Integer, must increment by 1+ for every Play Store upload |
| iOS build number | EAS managed | Auto-increments (add `"autoIncrement": true` in eas.json) |
| Git tag | Git | Tag every release: `v1.0.3`, `v1.1.0`, etc. |

### Enable iOS Auto-Increment

Add to `eas.json` under `build.production.ios`:

```json
"production": {
  "ios": {
    "buildConfiguration": "Release",
    "autoIncrement": true
  }
}
```

---

## 10. Useful Commands Cheatsheet

### Git Commands

```bash
# Branches
git branch                      # List local branches
git branch -a                   # List all branches (including remote)
git checkout <branch>           # Switch branch
git checkout -b <new-branch>    # Create + switch to new branch
git branch -d <branch>          # Delete local branch
git push origin --delete <branch>  # Delete remote branch

# Daily workflow
git status                      # See what's changed
git diff                        # See unstaged changes
git diff --staged               # See staged changes
git add <file>                  # Stage a file
git add .                       # Stage all changes (use carefully)
git commit -m "message"         # Commit staged changes
git push origin <branch>        # Push to GitHub
git pull origin <branch>        # Pull from GitHub

# History
git log --oneline -20           # Last 20 commits, compact
git log --oneline --graph       # Visual branch history

# Undo
git reset --soft HEAD~1         # Undo last commit, keep changes staged
git stash                       # Temporarily save changes
git stash pop                   # Restore stashed changes
git checkout -- <file>          # Discard changes in a file

# Tags
git tag v1.0.3                  # Create tag
git push origin v1.0.3          # Push tag to GitHub
git tag -l                      # List all tags
```

### EAS Commands

```bash
# Building
eas build --platform android --profile production
eas build --platform ios --profile production
eas build --platform all --profile production
eas build --platform android --profile preview      # Test APK

# Submitting
eas submit --platform android --profile production
eas submit --platform ios --profile production

# Build + Submit
eas build --platform all --profile production --auto-submit

# OTA Updates
eas update --branch production --message "description"
eas update:list                                      # List published updates

# Credentials
eas credentials                                      # Manage signing keys

# Other
eas build:list                                       # List recent builds
eas build:view                                       # View build details
eas whoami                                           # Check logged-in account
```

### Yarn/Expo Commands

```bash
yarn start                      # Start dev server
yarn android                    # Run on Android emulator/device
yarn ios                        # Run on iOS simulator
npx expo install <package>      # Install Expo-compatible package
npx expo doctor                 # Check for issues
```

---

## 11. Checklist: Before Every Release

### Code Checklist
- [ ] All features tested on device (not just emulator)
- [ ] No console.log/console.warn left in production code
- [ ] Audio cleanup works (no sounds playing after navigation)
- [ ] All new screens have error boundaries
- [ ] No hardcoded API keys or credentials
- [ ] TypeScript compiles with no errors (`npx tsc --noEmit`)

### Version Checklist
- [ ] `expo.version` bumped in app.json
- [ ] `android.versionCode` incremented in app.json
- [ ] Changes committed and pushed to `develop`
- [ ] `develop` merged into `main`
- [ ] Git tag created: `git tag vX.Y.Z && git push origin vX.Y.Z`

### Build Checklist
- [ ] Test with preview build first: `eas build --profile preview`
- [ ] Install preview APK/IPA and verify
- [ ] Then build production: `eas build --profile production`

### Store Checklist
- [ ] Screenshots updated (if UI changed)
- [ ] Store description updated (if features added)
- [ ] Privacy policy updated (if data collection changed)
- [ ] "What's new" / release notes written
- [ ] Submit and monitor review status

---

## Visual Workflow Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                     DAILY DEVELOPMENT                           │
│                                                                 │
│  develop ──commit──commit──commit──► test on device             │
│     │                                    │                      │
│     │  (big feature?)                    │                      │
│     ├──► feature/xyz ──►─────────────────┘                      │
│     │         │                                                 │
│     │    merge back to develop                                  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                      RELEASE                                    │
│                                                                 │
│  develop ──merge──► main                                        │
│                       │                                         │
│                  bump version                                   │
│                  git tag vX.Y.Z                                 │
│                       │                                         │
│              eas build --production                              │
│                       │                                         │
│              eas submit (or auto-submit)                         │
│                    ┌──┴──┐                                      │
│              Play Store  App Store                               │
│                    │       │                                     │
│               Review    Review                                  │
│                    │       │                                     │
│                 Live!    Live!                                   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                    OTA UPDATE                                   │
│  (JS-only changes, no store review needed)                      │
│                                                                 │
│  develop ──► eas update --branch production                     │
│                    │                                            │
│              Users get update                                   │
│              on next app open                                   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                     HOTFIX                                      │
│  (urgent production bug)                                        │
│                                                                 │
│  main ──► fix/critical-bug ──► main                             │
│                                  │                              │
│                          bump patch version                     │
│                          build + submit                         │
│                                  │                              │
│                          merge back to develop                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Quick Start: Do These First

1. **Fix yarn.lock** - Remove `yarn.lock` from `.gitignore`, then:
   ```bash
   git add yarn.lock
   git commit -m "chore: track yarn.lock for reproducible builds"
   ```

2. **Create develop branch:**
   ```bash
   git checkout -b develop
   git push -u origin develop
   ```

3. **Create privacy policy** - Host on GitHub Pages, Notion, or any public URL

4. **Sign up for stores:**
   - [Google Play Console](https://play.google.com/console) ($25 one-time)
   - [Apple Developer Program](https://developer.apple.com/programs/) ($99/year)

5. **Prepare store assets:**
   - Verify icon is 1024x1024 with no transparency
   - Take screenshots on different device sizes
   - Create feature graphic 1024x500 for Play Store
   - Write short description (80 chars) and full description

6. **Set up Google Service Account** for automated submissions

7. **Install expo-updates** for OTA capability:
   ```bash
   npx expo install expo-updates
   eas update:configure
   ```

8. **First production build:**
   ```bash
   eas build --platform all --profile production
   ```