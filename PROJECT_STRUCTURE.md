# 📁 Nestar Client - Complete Project Structure & Technologies

## 🎯 **Project Overview**

**Nestar** is a real estate platform built with Next.js 14, TypeScript, and GraphQL. It allows users to browse properties, connect with agents, and participate in community discussions.

---

## 🛠️ **Core Technologies**

### **Framework & Language**
- **Next.js 14.2.0** - React framework with SSR/SSG
- **TypeScript 4.6.2** - Type-safe JavaScript
- **React 18.2.0** - UI library
- **React DOM 18.2.0** - React rendering

### **Routing**
- **Page Router** (not App Router) - File-based routing
  - `pages/` directory = routes
  - `pages/index.tsx` = `/`
  - `pages/property/index.tsx` = `/property`
  - `pages/_app.tsx` = App wrapper
  - `pages/_document.tsx` = HTML document

---

## 📦 **Key Dependencies**

### **UI & Styling**
- **Material-UI (MUI) 5.10.1** - Component library
  - `@mui/material` - Core components
  - `@mui/icons-material` - Icons
  - `@mui/lab` - Experimental components
  - `@mui/x-date-pickers-pro` - Date pickers
- **SCSS/SASS 1.49.9** - CSS preprocessor
- **styled-components 5.3.3** - CSS-in-JS
- **styled-jsx 5.0.0** - Scoped CSS
- **Emotion 11.8.1** - CSS-in-JS (used by MUI)
  - `@emotion/react`
  - `@emotion/styled`

### **Data Management**
- **Apollo Client 3.5.10** - GraphQL client
  - `@apollo/client` - Core
  - `apollo-upload-client` - File uploads
  - `apollo-link-token-refresh` - Token refresh
  - `subscriptions-transport-ws` - WebSocket subscriptions
- **GraphQL 15.5.0** - Query language
- **Valtio 1.10.3** - State management

### **Forms & Input**
- **@toast-ui/react-editor 3.1.7** - Rich text editor
  - `@toast-ui/editor-plugin-color-syntax` - Color syntax
  - `@toast-ui/editor-plugin-table-merged-cell` - Table cells
- **react-slick 0.28.1** - Carousel/slider
- **swiper 8.3.1** - Touch slider
- **nouislider-react 3.4.1** - Range slider

### **Date & Time**
- **date-fns 2.28.0** - Date utilities
- **moment 2.29.3** - Date library
- **react-moment 1.1.2** - React wrapper for moment
- **@date-io/date-fns 2.14.0** - Date adapter

### **Internationalization**
- **next-i18next 14.0.3** - i18n for Next.js
- **i18next 21.6.11** - i18n framework
- **react-i18next 11.15.4** - React i18n

### **3D Graphics**
- **Three.js 0.150.1** - 3D library
- **@react-three/fiber 8.12.0** - React renderer for Three.js
- **@react-three/drei 9.58.5** - Three.js helpers

### **Utilities**
- **axios 0.27.2** - HTTP client
- **jwt-decode 3.1.2** - JWT decoder
- **js-cookie 3.0.1** - Cookie handler
- **react-cookie 4.1.1** - React cookie hook
- **browser-image-compression 2.0.0** - Image compression
- **numeral 2.0.6** - Number formatting
- **chart.js 3.8.0** - Charts
- **animate.css 4.1.1** - Animations
- **react-spring 9.4.5** - Animation library
- **sweetalert2 11.7.27** - Alert dialogs
- **notistack 2.0.5** - Toast notifications

### **Icons**
- **@mui/icons-material** - Material icons
- **react-icons 4.4.0** - Icon library
- **phosphor-react 1.4.1** - Phosphor icons

### **Other**
- **react-telegram-auth 1.0.3** - Telegram auth
- **react-scrollable-feed 1.3.2** - Scrollable chat feed
- **react-tree 0.0.4** - Tree component

---

## 📂 **Project Structure**

```
nestar-client/
├── apollo/                    # GraphQL setup
│   ├── client.ts             # Apollo Client configuration
│   ├── store.ts              # Reactive variables (global state)
│   ├── admin/                # Admin GraphQL operations
│   │   ├── mutation.ts
│   │   └── query.ts
│   └── user/                 # User GraphQL operations
│       ├── mutation.ts       # Mutations (create, update, delete)
│       └── query.ts          # Queries (read operations)
│
├── libs/                      # Shared libraries
│   ├── auth/                 # Authentication logic
│   │   └── index.ts         # Login, signup, logout
│   ├── components/           # Reusable React components
│   │   ├── admin/           # Admin components
│   │   ├── agent/           # Agent-related components
│   │   ├── community/       # Community/forum components
│   │   ├── common/          # Shared components
│   │   ├── cs/              # Customer service components
│   │   ├── homepage/        # Homepage components
│   │   ├── layout/          # Layout components
│   │   ├── member/          # Member profile components
│   │   ├── mypage/          # User dashboard components
│   │   ├── property/        # Property components
│   │   ├── Chat.tsx         # Chat component
│   │   ├── Footer.tsx       # Footer
│   │   └── Top.tsx          # Header/Navigation
│   ├── config.ts            # Configuration constants
│   ├── enums/               # TypeScript enums
│   │   ├── board-article.enum.ts
│   │   ├── comment.enum.ts
│   │   ├── member.enum.ts
│   │   ├── property.enum.ts
│   │   └── ...
│   ├── hooks/               # Custom React hooks
│   │   └── useDeviceDetect.ts  # Detect mobile/desktop
│   ├── types/               # TypeScript type definitions
│   │   ├── board-article/   # Article types
│   │   ├── comment/         # Comment types
│   │   ├── member/          # Member/user types
│   │   ├── property/        # Property types
│   │   └── ...
│   ├── sweetAlert.ts        # Alert helper
│   └── utils.ts             # Utility functions
│
├── pages/                    # Next.js pages (routes)
│   ├── _app.tsx             # App wrapper (providers, global styles)
│   ├── _document.tsx        # HTML document
│   ├── index.tsx            # Homepage (/)
│   ├── _admin/              # Admin pages (protected)
│   │   ├── index.tsx
│   │   ├── community/
│   │   ├── cs/
│   │   ├── properties/
│   │   └── users/
│   ├── account/
│   │   └── join.tsx         # Login/Signup page
│   ├── agent/               # Agent pages
│   │   ├── index.tsx        # Agent list
│   │   └── detail.tsx        # Agent detail
│   ├── community/           # Community pages
│   │   ├── index.tsx        # Article list
│   │   └── detail.tsx        # Article detail
│   ├── property/             # Property pages
│   │   ├── index.tsx        # Property list
│   │   └── detail.tsx        # Property detail
│   ├── member/              # Member profile
│   ├── mypage/              # User dashboard
│   └── ...
│
├── public/                   # Static files
│   ├── img/                 # Images
│   ├── locales/             # Translation files
│   │   ├── en/
│   │   ├── kr/
│   │   └── ru/
│   └── video/
│
├── scss/                     # Stylesheets
│   ├── app.scss             # Main styles
│   ├── reset.scss           # CSS reset
│   ├── variables.scss       # SCSS variables
│   ├── MaterialTheme/       # MUI theme
│   ├── mobile/              # Mobile styles
│   │   ├── general.scss
│   │   └── main.scss
│   └── pc/                  # Desktop styles
│       ├── main.scss
│       ├── general.scss
│       ├── homepage/
│       ├── property/
│       ├── community/
│       └── ...
│
├── next.config.js            # Next.js configuration
├── next-i18next.config.js    # i18n configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies
```

---

## 🎨 **Styling Architecture**

### **SCSS Structure**
- **Mobile-first approach** - Separate mobile/desktop styles
- **Component-based** - Each page has its own SCSS file
- **Variables** - Shared variables in `variables.scss`
- **Reset** - CSS reset in `reset.scss`

### **Styling Methods Used**
1. **SCSS Modules** - Component-scoped styles
2. **Material-UI Theme** - MUI component styling
3. **Styled Components** - CSS-in-JS for dynamic styles
4. **Inline Styles** - For dynamic values (background images, etc.)

---

## 🔌 **Data Flow Architecture**

### **GraphQL Setup**
```
Component
  ↓
useQuery / useMutation (Apollo)
  ↓
Apollo Client (apollo/client.ts)
  ↓
Auth Link (adds JWT token)
  ↓
HTTP Link or WebSocket Link
  ↓
Backend GraphQL API
```

### **State Management**
- **Apollo Cache** - GraphQL data caching
- **Reactive Variables** - Global state (user info, theme)
- **React State** - Component-level state
- **Local Storage** - JWT tokens, preferences

---

## 🧩 **Component Architecture**

### **Layout System**
- **LayoutHome** - Homepage layout (with header filter)
- **LayoutBasic** - Simple layout (login, about)
- **LayoutFull** - Full-width layout
- **LayoutAdmin** - Admin panel layout

### **Component Patterns**
- **Page Components** - In `pages/` (routes)
- **Feature Components** - In `libs/components/` (reusable)
- **Layout Components** - Wrappers for pages
- **HOC Pattern** - `withLayoutMain()`, `withLayoutBasic()`

---

## 🔐 **Authentication Flow**

```
User enters credentials
  ↓
logIn() or signUp() (libs/auth/index.ts)
  ↓
GraphQL mutation (Apollo)
  ↓
Backend validates
  ↓
Returns JWT token
  ↓
Save to localStorage
  ↓
Decode token
  ↓
Update userVar (reactive variable)
  ↓
All components know user is logged in
```

---

## 🌍 **Internationalization (i18n)**

- **Languages**: English (en), Korean (kr), Russian (ru)
- **Default**: English
- **Files**: `public/locales/{lang}/common.json`
- **Usage**: `serverSideTranslations()` in pages
- **Components**: `useTranslation()` hook

---

## 📱 **Responsive Design**

### **Device Detection**
- **Custom Hook**: `useDeviceDetect()`
- **Detection**: User agent string
- **Returns**: `'mobile'` or `'desktop'`

### **Responsive Strategy**
- **Separate Components** - Different JSX for mobile/desktop
- **Separate Styles** - `scss/mobile/` and `scss/pc/`
- **Conditional Rendering** - `if (device === 'mobile')`

---

## 🎯 **Key Features**

### **Property Management**
- Browse properties
- Filter by location, price, size
- View property details
- Save favorites
- Track visited properties

### **Agent System**
- Agent profiles
- Agent listings
- Follow agents
- Agent reviews

### **Community**
- Article board
- Comments
- Likes
- Categories

### **User Dashboard**
- Profile management
- My properties
- My favorites
- My articles
- Settings

### **Admin Panel**
- User management
- Property management
- Community moderation
- Customer service

---

## 🔧 **Development Tools**

### **Build Tools**
- **Next.js** - Built-in bundler
- **TypeScript** - Type checking
- **Sass Loader** - SCSS compilation
- **Babel** - JavaScript transpilation

### **Code Quality**
- **ESLint 8.9.0** - Linting
- **Prettier 2.7.1** - Code formatting
- **TypeScript** - Type safety

### **Version Control**
- **standard-version** - Version bumping

---

## 📝 **File Naming Conventions**

- **Components**: PascalCase (`TopAgentCard.tsx`)
- **Pages**: lowercase (`index.tsx`, `join.tsx`)
- **Hooks**: camelCase with `use` prefix (`useDeviceDetect.ts`)
- **Types**: PascalCase (`Member.ts`, `Property.ts`)
- **Enums**: camelCase with `.enum.ts` suffix (`member.enum.ts`)
- **Styles**: kebab-case (`homepage.scss`, `top-agents.scss`)

---

## 🚀 **Scripts**

```json
{
  "dev": "next dev",           // Development server
  "build": "next build",       // Production build
  "start": "next start",       // Start production server
  "lint": "next lint",         // Run ESLint
  "changelog": "standard-version --skip.tag"  // Version bump
}
```

---

## 🔗 **Environment Variables**

Required in `.env`:
- `REACT_APP_API_URL` - Backend API URL
- `REACT_APP_API_GRAPHQL_URL` - GraphQL endpoint
- `REACT_APP_API_WS` - WebSocket URL

---

## 📊 **Technology Summary**

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 14 (Page Router) |
| **Language** | TypeScript 4.6.2 |
| **UI Library** | React 18.2.0 |
| **Component Library** | Material-UI 5.10.1 |
| **Styling** | SCSS, styled-components, Emotion |
| **Data Fetching** | Apollo Client 3.5.10 |
| **API** | GraphQL |
| **State Management** | Apollo Cache + Reactive Variables |
| **i18n** | next-i18next |
| **3D Graphics** | Three.js + React Three Fiber |
| **Forms** | Material-UI components |
| **Date Handling** | date-fns, moment |
| **Icons** | Material Icons, React Icons |
| **Animations** | animate.css, react-spring |
| **Charts** | Chart.js |
| **Image Handling** | browser-image-compression |
| **Alerts** | SweetAlert2, Notistack |

---

## 🎓 **Architecture Patterns**

1. **Component-Based** - Reusable components
2. **HOC Pattern** - Higher-order components for layouts
3. **Custom Hooks** - Reusable logic
4. **TypeScript Interfaces** - Type safety
5. **GraphQL** - Single endpoint, flexible queries
6. **Reactive State** - Apollo reactive variables
7. **Responsive Design** - Mobile-first, separate layouts
8. **Internationalization** - Multi-language support

---

**This is a modern, type-safe, scalable real estate platform built with industry-standard technologies!** 🏠✨
