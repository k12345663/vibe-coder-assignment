# Project Changes Report (`changed.md`)

This report provides a detailed breakdown of the bugs, layout limitations, and code issues identified in the starter repository, the implementations delivered to resolve them, the architectural choices made, and their direct impact on the codebase and user experience.

---

## 1. What Were the Problems?

### 🐛 Issue A: Case-Sensitive Username Filtering
- **Problem:** In `src/utils/dataHelpers.ts` (`filterProfiles`), searching matched usernames using `p.username.includes(query)`. The username field in the dataset was not lowercase-normalized during comparison.
- **Why it was a problem:** A query for "mrbeast" would fail to match "@MrBeast" or "@MrBeast6000". This resulted in a broken user search experience.

### 🐛 Issue B: Incorrect Engagement Rate Metric Calculation
- **Problem:** In `ProfileDetailPage.tsx`, the engagement rate was rendered as `(user.engagement_rate * 10000).toFixed(2) + "%"`. 
- **Why it was a problem:** In the dataset, engagement rate is a decimal (e.g., `0.01425` represents `1.43%`). Multiplying by `10000` yielded an inflated value of `142.50%` instead of `1.43%`.

### 🐛 Issue C: Mapped Metric Label Bug ("Engagements")
- **Problem:** In `ProfileDetailPage.tsx`, the performance card with the label "Engagements" rendered `formatEngagementRate(user.engagement_rate)` instead of formatting the actual engagement count (`user.engagements`).
- **Why it was a problem:** The display was swapped—both the "Engagement Rate" and "Engagements" cards showed variations of the engagement rate percentage, completely hiding the creator's true engagement volume (e.g., `1.3M`).

### 🐛 Issue D: Stubbed "Add to List" Shortlist Buttons
- **Problem:** The "Add to List" buttons on both the creator list card and the profile detail page were statically hardcoded with `disabled` attributes and did nothing when clicked.
- **Why it was a problem:** The primary product requirement—compiling and managing marketing shortlists—was completely missing.

### ⚠️ Issue E: Synchronous React State Setter in `useEffect` (Cascading Renders)
- **Problem:** In the profile details page, the effect hook called `setLoaded(false)` synchronously in its body when the `username` parameter changed.
- **Why it was a problem:** Calling state setters synchronously inside `useEffect` causes React to schedule cascading re-renders before paint, hurting runtime performance. It was flagged as a compilation error by the project's ESLint hooks setup.

### ⚠️ Issue F: Restrictive, Boxed-in Layout Design
- **Problem:** The starter layout was forced into a fixed width of `1126px` with a global `text-align: center` rule on `#root`.
- **Why it was a problem:** The application looked outdated, was not responsive on mobile screens, and all text alignments inside panels had to be overridden with `text-left` classes.

### ⚠️ Issue G: Deprecated Social Brand Icons in Newer Lucide Packages
- **Problem:** The starter template depended on installing a newer version of `lucide-react` (v0.400+), which deprecated and removed all brand icons (Instagram, YouTube, etc.) to minimize package footprint.
- **Why it was a problem:** Standard imports like `import { Instagram, Youtube } from 'lucide-react'` threw compilation failures, blocking production build steps.

---

## 2. What We Changed?

### 🛠️ The Fixes
- **Case-Insensitive Search:** Updated `filterProfiles` to normalize both search terms and usernames using `.toLowerCase()`.
- **Metric Scaling & Mappings:** Hooked the details cards to use the `formatEngagementRate` helper (multiplying by `100` correctly) and mapped the "Engagements" card to display the formatted engagement count (`formatFollowers(user.engagements)`).
- **ESLint-Compliant Async Lifecycles:** Refactored `useEffect` in the profile details page:
  - Removed the synchronous `setLoaded(false)`.
  - Added a cleanup function that sets states back to default when the user navigates away.
  - Implemented an `active` subscription flag to prevent state mutations on unmounted components (race condition safeguard).

### 🆕 Architecture & State Management (Zustand)
- **Store Creation:** Created a Zustand store (`src/store/useStore.ts`) that manages:
  - `platform` selection state.
  - `searchQuery` parameters.
  - Advanced search filter levels (`minFollowers` and `minEngagement`).
  - An index of custom campaigns (`lists` schema).
  - A debugger session click counter.
- **Shortlist Persistence:** Configured Zustand's `persist` middleware, automatically caching shortlists to the browser's `localStorage`.
- **State Preservation:** Storing filter states globally ensures that navigating between details and dashboard preserves the user's scroll location and current search queries.

### 🆕 Campaign Shortlist Manager
- Created a sliding drawer sidebar (`src/components/ShortlistPanel.tsx`):
  - Users can create, switch, and delete multiple custom outreach campaigns.
  - Sidebar dynamically renders creator summaries, platform indicators, and follower values.
  - Implemented a "Copy Usernames" function that formats the shortlist as `@user1, @user2` and copies it to the clipboard.
  - Implemented duplicate checking logic inside the store action (`addProfileToList`).

### 🆕 Growth Charts (Without Package Bloat)
- Created a standalone SVG line chart component (`src/components/StatChart.tsx`) to draw creator stats history (`stat_history` array).
- Features interactive month nodes, gridlines, metric toggling, and background gradient areas.

### 🆕 UI/UX Redesign
- **Responsive Layout:** Overhauled `src/index.css` to allow full-viewport responsiveness and defined clean styling tokens.
- **Glassmorphism Theme:** Added a dark/light mode toggle with persistence and configured grid cards (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) with hover animation highlights.
- **Brand SVG Icons (`SocialIcons.tsx`):** Created inline custom SVGs for Instagram, YouTube, and TikTok to replace the missing Lucide brand icons.

---

## 3. What Is the Impact of Our Change?

- **Functional Correctness:** Influencer metrics (engagement rates, likes, and followers) are now mathematically accurate and properly labeled, giving clean data to the marketer.
- **Campaign Utility:** Marketers can now actively build outreach lists, categorize them (e.g. by niche), copy copy-pasteable handles directly, and refresh pages without losing their progress.
- **Responsive Navigation:** The site runs smoothly on mobile phones, tablets, and wide desktop screens alike.
- **Improved Performance:** 
  - Using Zustand eliminates top-level context updates and avoids unnecessary component re-renders.
  - The custom SVG chart draws complex analytics curves instantly without loading large, heavy external libraries like Recharts or Chart.js.
  - Cleaning up React effects prevents memory leaks and console errors.

---

## 4. Why We Changed It? (Rationale & Decisions)

- **Why Zustand?** 
  Context API causes all child consumers to re-render whenever *any* state in the value object changes. Zustand uses a selective, hook-based subscription model. It is lighter, faster, supports native local-storage persistence middleware, and requires significantly less boilerplate.
- **Why Custom SVG Charts?**
  Installing charts libraries (like Chart.js or Recharts) can add several megabytes of dependency bloat to a bundle, creating slower load speeds on mobile networks. Since we already have the monthly metrics array, mapping array points directly to responsive SVG paths is highly performant, fully styleable via CSS, and lightweight.
- **Why Staging and Local Node Configurations?**
  Vite 8 requires newer Node versions (>=20.19 or >=22.12). Adding a localized, git-ignored `.node/` directory ensures developers can compile and run builds on any host system without forcing global runtime upgrades.
