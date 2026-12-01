# 📚 Digital Notes & Course-Selling Platform

A modern, scalable web platform for selling digital study notes, handwritten summaries, downloadable PDFs, and complete video courses.

---

## 🎯 Project Purpose

This platform is engineered to empower educators and content creators to monetize their knowledge assets:
- **Students can:** Browse, search, filter, preview, and purchase notes and courses, securely download high-yield PDFs, and access their learning materials from a dedicated student dashboard.
- **Administrators can:** Manage products, upload PDFs to cloud storage, organize subject categories, set pricing, view orders, manage coupons, and track sales analytics.

---

## 🛠️ Tech Stack & Storage Architecture

| Technology | Purpose |
| :--- | :--- |
| **React 19** | Modern UI component library |
| **Vite 6** | Ultra-fast build tool and dev server |
| **JavaScript (ES Modules)** | Core application logic |
| **Tailwind CSS v4** | Modern utility-first CSS design system |
| **React Router v7** | Nested layouts, protected routes, and lazy code splitting |
| **Lucide React** | Consistent, modern icon system |
| **Firebase Authentication** | Email & password auth with persistent sessions and password reset |
| **Cloud Firestore** | NoSQL database for users, study notes, categories, and orders |
| **Google Drive** | Primary storage for PDF notes and files (No Firebase Cloud Storage needed) |
| **Context API** | Reactive Auth, Cart, Wishlist, and Toast notifications state |

> [!IMPORTANT]
> **No Firebase Cloud Storage:** All study notes and PDFs are hosted directly on Google Drive using standard shareable view links. The platform automatically converts these links into in-browser embedded previews and direct download URLs.

---

## 📁 Scalable Folder Architecture

```text
├── public/                 # Static assets (favicons, logos)
├── src/
│   ├── assets/             # Media assets, illustrations
│   ├── components/         # Reusable UI component library
│   │   ├── common/         # Base UI components
│   │   │   ├── Accordion.jsx     # Animated collapsible FAQ & curriculum
│   │   │   ├── Alert.jsx         # Status and warning alerts
│   │   │   ├── Badge.jsx         # Category & level pills
│   │   │   ├── Breadcrumb.jsx    # Navigational breadcrumbs
│   │   │   ├── Button.jsx        # Standard button with variants & sizes
│   │   │   ├── Card.jsx          # Container cards
│   │   │   ├── CategoryCard.jsx  # Subject category cards with icon mapping
│   │   │   ├── CourseCard.jsx    # Video course cards with metadata
│   │   │   ├── EmptyState.jsx    # Zero-result fallback views
│   │   │   ├── FilterPanel.jsx   # Desktop & mobile filter sidebar
│   │   │   ├── Input.jsx         # Accessible form inputs
│   │   │   ├── LoadingState.jsx  # Spinner & skeleton card loaders
│   │   │   ├── Modal.jsx         # Accessible dialogs with escape listener
│   │   │   ├── Pagination.jsx    # Numbered pagination controls
│   │   │   ├── PriceDisplay.jsx  # Currency & discount badge
│   │   │   ├── ProductCard.jsx   # Study notes card with preview action
│   │   │   ├── Rating.jsx        # Star rating with review counts
│   │   │   └── SearchBar.jsx     # Search input with clear trigger
│   │   └── layout/         # Shell components
│   │       ├── Footer.jsx        # Professional multi-column footer
│   │       ├── MainLayout.jsx    # Header, outlet, and footer shell
│   │       └── Navbar.jsx        # Sticky navigation with cart/wishlist badges
│   ├── config/             # Global application constants
│   ├── context/            # Reactive state management
│   │   ├── AuthContext.jsx       # Firebase Auth state & demo toggle
│   │   ├── CartContext.jsx       # Persistent cart with coupon calculations
│   │   ├── ToastContext.jsx      # Non-blocking notification toasts
│   │   └── WishlistContext.jsx   # Persistent student wishlist
│   ├── data/
│   │   └── demoData.js           # Centralized structured mock data
│   ├── hooks/              # Custom React hooks (useScrollToTop, etc.)
│   ├── pages/              # Lazy-loaded route views
│   │   ├── Admin/                # Administrative management portal
│   │   ├── Auth/                 # Login & Registration views with validation
│   │   ├── Cart/                 # Interactive cart & checkout simulation
│   │   ├── Courses/              # Courses catalog & Course details
│   │   ├── Dashboard/            # Student portal with nested views:
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── DashboardOverview.jsx
│   │   │   ├── MyCoursesPage.jsx
│   │   │   ├── MyNotesPage.jsx
│   │   │   ├── OrdersPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── WishlistPage.jsx
│   │   ├── Home/                 # Homepage with hero, categories & FAQ
│   │   ├── Notes/                # Notes catalog & Note details view
│   │   └── NotFound/             # 404 page
│   ├── routes/
│   │   └── AppRoutes.jsx         # Complete application route hierarchy
│   ├── services/
│   │   └── firebase.js           # Secure environment variable Firebase loader
│   ├── utils/
│   │   ├── formatters.js         # Currency (INR), date, file size helpers
│   │   └── googleDrive.js        # Google Drive cloud link helpers
│   ├── App.jsx                   # Providers wrapper & route entry
│   ├── index.css                 # Tailwind CSS rules & base styles
│   └── main.jsx                  # React DOM entry
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── index.html              # HTML shell
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite, Tailwind, and chunking config
└── README.md               # Project documentation
```

---

## 🧭 Application Routes

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | `HomePage` | Hero, trust strip, popular notes, categories, courses, how it works, testimonials, FAQ |
| `/notes` | `NotesPage` | Full notes catalog with live search, category pills, price range, and sorting |
| `/notes/:id` | `ProductDetailsPage` | Note cover, author, specs, TOC, preview modal, reviews, and purchase actions |
| `/courses` | `CoursesPage` | Video courses catalog with level filtering, search, and sorting |
| `/courses/:id` | `CourseDetailsPage` | Video intro preview, curriculum accordion, what you'll learn, requirements, and enrollment |
| `/cart` | `CartPage` | Cart items, discount coupon code (`STUDENT20`), order breakdown, checkout simulation |
| `/wishlist` | `WishlistPage` | Bookmarked study materials with one-click move to cart |
| `/login` | `LoginPage` | Student login with form validation and demo credential fill |
| `/register` | `RegisterPage` | Account creation with password confirmation and validation |
| `/dashboard` | `DashboardOverview` | Student overview with quick metrics, active courses, and recent transactions |
| `/dashboard/notes` | `MyNotesPage` | Purchased notes with in-browser document reader modal and PDF download simulation |
| `/dashboard/courses` | `MyCoursesPage` | Enrolled courses with lesson progress bars and continue course trigger |
| `/dashboard/orders` | `OrdersPage` | Full transaction records with downloadable invoice simulation |
| `/dashboard/profile` | `ProfilePage` | Personal details and university enrollment information |
| `/dashboard/settings` | `SettingsPage` | Password updates, notifications, and watermark preferences |
| `/admin` | `AdminDashboardOverview` | High-level metrics, active note count, category summary, recent notes |
| `/admin/notes` | `AdminNotesListPage` | Notes inventory table, publish/draft toggle, featured toggle, delete modal |
| `/admin/notes/new` | `AdminNoteFormPage` | Add new study note with real-time Google Drive URL parser & live PDF preview |
| `/admin/notes/:id/edit` | `AdminNoteFormPage` | Edit existing study note details, price, metadata, or Google Drive link |
| `/admin/categories` | `AdminCategoriesPage` | Subject category management with dependency check before deletion |
| `/admin/users` | `AdminUsersPage` | User directory table with manual role promotion (`student` ↔ `admin`) |
| `*` | `NotFoundPage` | 404 error page with quick home return |

---

## 🔑 Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> [!NOTE]
> When `.env` credentials are empty or during local offline evaluation, the application gracefully activates structured demo fallback data so all UI pages remain testable without crashes.

---

## 🛡️ Role-Based Access & Admin Setup

1. **Default Registration:** Every new user registered via `/register` is automatically assigned the `student` role in both Auth state and the Firestore `users/{uid}` collection.
2. **Access Control:** The `/admin` routes are protected both on the client by `AdminRoute.jsx` (which verifies `userProfile.role === 'admin'`) and on the database by `firestore.rules`.
3. **Promoting Your First Administrator:**
   - Sign up a new account via the `/register` page in your browser.
   - Open your **Firebase Console** → **Firestore Database** → **`users`** collection.
   - Locate your user document (identified by your `uid`).
   - Change the `role` field value from `"student"` to `"admin"`.
   - Refresh your application. An **Admin Portal** link will appear in your navbar, and you can now access `/admin`.

---

## 📁 Google Drive PDF Workflow

To add PDF study materials without Firebase Cloud Storage:
1. Upload your PDF file to your **Google Drive**.
2. Right-click the file → **Share** → set General access to **"Anyone with the link can view"**.
3. Copy the link (e.g., `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`).
4. In the **Admin Portal** (`/admin/notes/new`), paste the link into the **Google Drive File Link** field.
5. The application extracts the `FILE_ID` and automatically verifies:
   - **In-App Reader Preview:** `https://drive.google.com/file/d/FILE_ID/preview`
   - **Direct Download:** `https://drive.google.com/uc?export=download&id=FILE_ID`
   - **File Thumbnail:** `https://drive.google.com/thumbnail?id=FILE_ID&sz=w600`

---

## 🚀 How to Run Locally

```powershell
cd "d:\coding from antigravity\bhai site"
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

To verify production build:
```powershell
npm run build
```
