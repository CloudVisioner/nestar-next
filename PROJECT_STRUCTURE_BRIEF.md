# 📁 Project Structure - Brief Overview

## 🏗️ **Folder Organization**

### **Root Level**
```
nestar-client/
├── apollo/          # GraphQL & Apollo Client setup
├── libs/            # Shared libraries & utilities
├── pages/           # Next.js pages (routes)
├── public/          # Static files (images, translations)
├── scss/            # Stylesheets
└── package.json     # Dependencies
```

---

## 📂 **Key Folders Explained**

### **1. `apollo/` - Data Layer**
```
apollo/
├── client.ts        # Apollo Client configuration
├── store.ts         # Reactive variables (global state)
├── user/
│   ├── query.ts     # GraphQL queries (GET_*)
│   └── mutation.ts  # GraphQL mutations (CREATE_*, UPDATE_*)
└── admin/
    ├── query.ts     # Admin queries
    └── mutation.ts  # Admin mutations
```

**Purpose:** All GraphQL operations and data management

---

### **2. `libs/` - Shared Code**
```
libs/
├── auth/            # Authentication functions
│   └── index.ts     # login, signup, logout
├── components/      # Reusable React components
│   ├── homepage/    # Homepage components
│   ├── property/    # Property-related components
│   ├── agent/       # Agent components
│   ├── layout/      # Layout wrappers
│   └── mypage/      # User dashboard components
├── hooks/           # Custom React hooks
│   └── useDeviceDetect.ts  # Detect mobile/desktop
├── types/           # TypeScript type definitions
│   ├── property/    # Property types
│   ├── member/      # User/member types
│   └── ...
├── enums/           # TypeScript enums
├── config.ts        # Configuration constants
└── sweetAlert.ts    # Alert helpers
```

**Purpose:** Reusable code shared across the app

---

### **3. `pages/` - Routes (Next.js Page Router)**
```
pages/
├── _app.tsx         # App wrapper (providers, global styles)
├── _document.tsx    # HTML document
├── index.tsx        # Homepage (/)
├── property/
│   ├── index.tsx    # Property list (/property)
│   └── detail.tsx   # Property detail (/property/detail)
├── agent/
│   ├── index.tsx    # Agent list (/agent)
│   └── detail.tsx   # Agent detail (/agent/detail)
├── account/
│   └── join.tsx     # Login/Signup (/account/join)
└── _admin/          # Admin pages (protected)
```

**Pattern:** Each file = one route. `index.tsx` = list page, `detail.tsx` = detail page

---

### **4. `scss/` - Stylesheets**
```
scss/
├── app.scss         # Main stylesheet (imports all)
├── reset.scss       # CSS reset
├── variables.scss   # SCSS variables (colors, sizes)
├── MaterialTheme/   # Material-UI theme config
├── mobile/          # Mobile-specific styles
│   ├── main.scss
│   └── general.scss
└── pc/              # Desktop-specific styles
    ├── main.scss
    ├── general.scss
    ├── homepage/
    ├── property/
    └── ...
```

**Pattern:** 
- Separate mobile/desktop styles
- Component-based SCSS files
- Variables for consistency

---

### **5. `public/` - Static Assets**
```
public/
├── img/             # Images (icons, banners, etc.)
├── locales/         # Translation files
│   ├── en/
│   ├── kr/
│   └── ru/
└── video/
```

---

## 🎨 **Styling Architecture**

### **Styling Methods Used:**

1. **SCSS Modules** (Primary)
   - Component-scoped styles
   - Files in `scss/pc/` and `scss/mobile/`
   - Example: `scss/pc/property/property.scss`

2. **Material-UI Theme** (Components)
   - MUI components use theme
   - Config in `scss/MaterialTheme/`

3. **Styled Components** (Dynamic)
   - CSS-in-JS for dynamic styles
   - Used for conditional styling

4. **Inline Styles** (Specific cases)
   - Background images
   - Dynamic values

### **Responsive Strategy:**
- **Separate files:** `scss/mobile/` vs `scss/pc/`
- **Conditional rendering:** Different JSX for mobile/desktop
- **Device detection:** `useDeviceDetect()` hook

---

## 🧩 **Component Structure Pattern**

### **Typical Component:**
```typescript
// libs/components/homepage/TopAgents.tsx

import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_AGENTS } from '../../../apollo/user/query';

const TopAgents = (props) => {
  // 1. State
  const [agents, setAgents] = useState([]);
  
  // 2. Apollo Query
  const { data, loading } = useQuery(GET_AGENTS, {
    onCompleted: (data) => setAgents(data.getAgents.list),
  });
  
  // 3. Device Detection
  const device = useDeviceDetect();
  
  // 4. Conditional Rendering
  if (device === 'mobile') {
    return <MobileView />;
  }
  return <DesktopView />;
};
```

**Pattern:**
1. Imports (React, Apollo, types)
2. State management
3. Apollo queries/mutations
4. Device detection
5. Conditional rendering (mobile/desktop)

---

## 📝 **File Naming Conventions**

- **Components:** PascalCase (`TopAgentCard.tsx`)
- **Pages:** lowercase (`index.tsx`, `detail.tsx`)
- **Hooks:** camelCase with `use` prefix (`useDeviceDetect.ts`)
- **Types:** PascalCase (`Property.ts`, `Member.ts`)
- **Enums:** camelCase with `.enum.ts` (`member.enum.ts`)
- **Styles:** kebab-case (`top-agents.scss`, `property-detail.scss`)

---

## 🔄 **Data Flow Pattern**

```
Component (pages/ or libs/components/)
  ↓
useQuery / useMutation (Apollo hooks)
  ↓
GraphQL Operations (apollo/user/query.ts or mutation.ts)
  ↓
Apollo Client (apollo/client.ts)
  ↓
Backend API
```

---

## 🎯 **Key Patterns**

### **1. Page Structure:**
```typescript
// pages/property/index.tsx
const PropertyList = () => {
  // State
  // Apollo queries
  // Handlers
  // Conditional rendering (mobile/desktop)
  return <Layout><Content /></Layout>;
};
export default withLayoutMain(PropertyList);
```

### **2. Component Structure:**
```typescript
// libs/components/homepage/TopAgents.tsx
const TopAgents = (props) => {
  // Props destructuring
  // State
  // Apollo queries
  // Device detection
  // Conditional rendering
  return <JSX />;
};
```

### **3. Apollo Pattern:**
```typescript
// Query
const { data, loading, refetch } = useQuery(GET_AGENTS, {
  fetchPolicy: 'network-only',
  variables: { input: filter },
  onCompleted: (data) => setState(data),
});

// Mutation
const [likeProperty] = useMutation(LIKE_PROPERTY);
await likeProperty({ variables: { input: id } });
await refetch();
```

---

## 📊 **Summary**

| Aspect | Structure |
|--------|-----------|
| **Pages** | `pages/` - File-based routing |
| **Components** | `libs/components/` - Organized by feature |
| **Data** | `apollo/` - GraphQL operations |
| **Styles** | `scss/` - Separate mobile/desktop |
| **Types** | `libs/types/` - TypeScript definitions |
| **Hooks** | `libs/hooks/` - Custom React hooks |
| **Utils** | `libs/` - Shared utilities |

---

## 🎨 **Design Philosophy**

1. **Component-Based** - Reusable, modular components
2. **Feature-Based Organization** - Group by feature (property, agent, etc.)
3. **Separation of Concerns** - Data (apollo), UI (components), Styles (scss)
4. **Responsive First** - Mobile/desktop separate implementations
5. **Type Safety** - TypeScript throughout
6. **Consistent Naming** - Clear, predictable file names

---

**This structure provides clear organization, easy navigation, and maintainable code!** ✨
