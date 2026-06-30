# VibeSeeker — Influencer Analytics & Shortlist Manager

VibeSeeker is a highly polished, responsive influencer search and discovery web application built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**. It enables marketing campaigns to browse top creators across Instagram, YouTube, and TikTok, apply advanced filtering, analyze creator performance trends, and manage custom campaign shortlists.

This project was upgraded and refactored from the starter template to implement premium features, resolve intentional bugs, and establish modern engineering best practices.

---

## 🚀 Getting Started

Ensure you are running **Node.js v20.19+** or **v22.12+** (due to Vite 8 requirements).

1. **Install Dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```
   *(Note: `--legacy-peer-deps` is required because the starter template's `react-beautiful-dnd` uses React 16-18 peer declarations, whereas this project is built on React 19).*

2. **Start Dev Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Production Build Compilation**
   ```bash
   npm run build
   ```
   This compiles TypeScript checking and packages the application via Vite/Rolldown.

4. **Lint Verification**
   ```bash
   npm run lint
   ```

---

## 🛠️ Summary of Changes & Upgrades

### 1. Found & Fixed Bugs (Original Project Flaws)
- **Case-Insensitive Searching**: Corrected the filter matching in `src/utils/dataHelpers.ts` so username keyword filtering is case-insensitive.
- **Engagement Rate Scaling Error**: Fixed the metric rendering on `ProfileDetailPage.tsx` where the decimal was multiplied by `10000` (e.g. displaying `142.50%` instead of `1.43%`).
- **Engagements Field Content Swap**: Corrected the performance card on the detail page, which previously rendered the engagement rate under the "Engagements" label instead of the actual engagement count.
- **Synchronous setState inside React Effect**: Refactored the `useEffect` block in the detail page to prevent calling `setLoaded(false)` synchronously inside the effect body (which triggers cascading renders and is flagged by ESLint). Implemented an unmount cleanup function and subscription check to guard against race conditions.

### 2. State Management (Zustand Migration)
- Replaced props drilling and local states with a robust **Zustand global store** (`src/store/useStore.ts`).
- Connected active platform selections, keyword queries, and advanced slider thresholds to the store. Navigating to a profile detail page and returning back now preserves your active search filters!
- Utilized Zustand's `persist` middleware to automatically synchronize the shortlists to `localStorage`.

### 3. Campaign Shortlist Manager
- Created a drawer component (`src/components/ShortlistPanel.tsx`) enabling users to:
  - Create multiple custom campaign categories (e.g. "Gaming Creators", "Summer Campaign").
  - Switch active lists or delete custom campaigns.
  - View summaries of shortlisted creators (avatar, name, followers) and remove them.
  - Automatically copy all usernames to the clipboard formatted as `@username1, @username2` for convenient campaign outreach.
  - Prevent duplicate entries (adding the same creator twice to a list is blocked).

### 4. Advanced Search & Filtering
- Upgraded the filter panel with a collapsible "Filters" drawer.
- Implemented **Follower-Tier Selector Buttons** (Any, 10K+, 100K+, 1M+, 10M+) for easier log-based filtering compared to linear sliders.
- Added a **Minimum Engagement Rate Slider** (ranging from 0% to 10%).

### 5. Custom Historical Growth Visualizations
- Created `src/components/StatChart.tsx` — a custom SVG-based line chart displaying historical stats over time.
- Integrated a metric switcher (Follower Growth, Avg Views, Avg Likes) depending on available historical JSON structures.
- Added mouse hover nodes displaying tooltip counts, grid lines, and gradient-filled areas under the line curve.

### 6. Premium UI/UX Design System
- Built a fluid theme engine supporting **Light Mode and Dark Mode** with user preference persistence.
- Overhauled the grid columns using **Tailwind CSS CSS Grid** (1 col on mobile, 2 on tablet, 3 on desktop) instead of a fixed `700px` centered view.
- Added visual details like overlapping profile photos, brand-colored badge pills (Instagram sunset gradient, YouTube red, TikTok neon borders), glassmorphism styles, custom scrollbars, and micro-interactions.

---

## 📦 Libraries Added

- **`zustand`** — Chosen for lightweight, hooks-based global state management with simple persistence and selectors, avoiding the boilerplate of Redux and the re-render performance issues of React Context.
- **`lucide-react`** — Selected for standard, high-quality outline icons.

---

## 🧐 Technical Assumptions & Trade-offs

### 1. Brand Icons
*Assumption/Trade-off*: Newer versions of Lucide (v0.400+) deprecated all social brand icons (Instagram, YouTube, etc.) to minimize package size and bypass trademark issues. Rather than installing a bulky brand-icon library, we created a small inline helper `src/components/SocialIcons.tsx` that exports optimized, scalable SVGs. This minimized extra dependencies and bundle size.

### 2. Client-side Filtering
*Assumption/Trade-off*: Since the search datasets in `src/assets/data/search/` are loaded statically from static JSON records (~10 profiles per platform), filtering is computed on the client side. If this were a production system connecting to a database, we would refactor this to fetch results via query parameters (with debounce checks) on the server side to handle pagination and millions of creators.

### 3. List Storage Schema
*Assumption/Trade-off*: Shortlists store the full summary data of the creators rather than just their `user_id`. This allows the shortlist sidebar to display creator cards instantly without refetching or loading their full profile JSONs from the server, improving performance and responsiveness.

---

## 🔮 Remaining Improvements

If given more time, the following additions would make this product even more production-ready:
1. **Dynamic Backend Integration**: Migrate the static JSON loaders to an active REST or GraphQL API with database support.
2. **Audience Demographics**: The profile JSONs contain rich demographic info (age, gender, location distribution of the audience). We could render visual pie charts of this audience breakdown on the detail page.
3. **Shortlist Collaboration**: Support sharing shortlists via short-URL generation or exporting lists directly to CSV/PDF reports.
4. **Unit & Integration Tests**: Add Vitest or Playwright test suites to automate verification of the state filters and duplicate checking logic.
