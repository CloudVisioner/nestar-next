# 🔄 Data Flow & Apollo Client Patterns - Complete Guide

## 🎯 **Overview**

This project uses **Apollo Client 3.5.10** with **GraphQL** for all data communication between frontend and backend. The architecture follows a **declarative data fetching pattern** with automatic caching and state management.

---

## 🏗️ **Architecture Layers**

```
┌─────────────────────────────────────────────────┐
│         REACT COMPONENTS (UI Layer)              │
│  useQuery, useMutation, useReactiveVar          │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│      APOLLO CLIENT (Data Layer)                   │
│  - Query/Mutation Definitions (gql)               │
│  - Cache Management                               │
│  - Reactive Variables                             │
└─────────────────┬──────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│      APOLLO LINKS (Middleware Chain)              │
│  1. Error Link                                    │
│  2. Token Refresh Link                            │
│  3. Auth Link (adds JWT)                          │
│  4. Split Link (HTTP vs WebSocket)                │
└─────────────────┬──────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│      NETWORK LAYER                                │
│  - HTTP Link (for queries/mutations)              │
│  - WebSocket Link (for subscriptions)             │
└─────────────────┬──────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│      BACKEND GRAPHQL API                          │
│  - Single endpoint                                │
│  - Queries, Mutations, Subscriptions              │
└───────────────────────────────────────────────────┘
```

---

## 📡 **Technologies Used**

### **Core Data Technologies**
- **Apollo Client 3.5.10** - GraphQL client library
- **GraphQL 15.5.0** - Query language
- **apollo-upload-client** - File upload support
- **subscriptions-transport-ws** - WebSocket for real-time
- **apollo-link-token-refresh** - Token refresh (not fully implemented)

### **State Management**
- **Apollo InMemoryCache** - Automatic caching
- **Reactive Variables** - Global state (user info, theme)
- **React State** - Component-level state
- **LocalStorage** - JWT tokens

---

## 🔌 **Apollo Client Setup**

### **File: `apollo/client.ts`**

This file creates a **single Apollo Client instance** with middleware chain.

#### **Key Components:**

1. **Apollo Client Instance**
   ```typescript
   let apolloClient: ApolloClient<NormalizedCacheObject>;
   ```
   - Singleton pattern (one instance per browser)
   - Shared across entire app

2. **Link Chain (Middleware Pipeline)**
   ```
   Error Link → Token Refresh → Split → HTTP/WebSocket
   ```

3. **Authentication Link**
   - Automatically adds JWT token to every request
   - Reads from `localStorage.getItem('accessToken')`

4. **Split Link**
   - Routes requests based on type:
     - **Subscriptions** → WebSocket
     - **Queries/Mutations** → HTTP

---

## 📝 **GraphQL Operations**

### **1. Queries (Read Data)**

**Location:** `apollo/user/query.ts`

**Pattern:**
```typescript
export const GET_AGENTS = gql`
  query GetAgents($input: AgentsInquiry!) {
    getAgents(input: $input) {
      list {
        _id
        memberNick
        memberImage
        // ... more fields
      }
      metaCounter {
        total
      }
    }
  }
`;
```

**Structure:**
- **Query Name**: `GetAgents` (descriptive)
- **Variables**: `$input: AgentsInquiry!` (typed input)
- **Response**: Structured data with list and metadata

**Common Queries:**
- `GET_AGENTS` - List of agents
- `GET_PROPERTIES` - List of properties
- `GET_MEMBER` - Single member profile
- `GET_BOARD_ARTICLES` - Community articles
- `GET_COMMENTS` - Comments
- `GET_FAVORITES` - User favorites

---

### **2. Mutations (Write Data)**

**Location:** `apollo/user/mutation.ts`

**Pattern:**
```typescript
export const SIGN_UP = gql`
  mutation Signup($input: MemberInput!) {
    signup(input: $input) {
      _id
      memberNick
      accessToken
      // ... more fields
    }
  }
`;
```

**Structure:**
- **Mutation Name**: `Signup` (action verb)
- **Variables**: `$input: MemberInput!` (typed input)
- **Response**: Returns created/updated data

**Common Mutations:**
- `LOGIN` - User login
- `SIGN_UP` - User registration
- `UPDATE_MEMBER` - Update profile
- `CREATE_PROPERTY` - Create property
- `LIKE_TARGET_PROPERTY` - Like property
- `CREATE_COMMENT` - Add comment
- `SUBSCRIBE` - Follow user

---

## 🎣 **Apollo Hooks Patterns**

### **1. useQuery Hook**

**Purpose:** Fetch data (read operations)

**Pattern:**
```typescript
const {
  loading: getAgentsLoading,
  data: getAgentsData,
  error: getAgentsError,
  refetch: getAgentsRefetch,
} = useQuery(GET_AGENTS, {
  fetchPolicy: 'network-only',
  variables: { input: initialInput },
  notifyOnNetworkStatusChange: true,
  onCompleted: (data: T) => {
    setTopAgents(data?.getAgents?.list);
  },
});
```

**Returns:**
- `loading` - Boolean, true while fetching
- `data` - Response data (undefined until loaded)
- `error` - Error object if failed
- `refetch` - Function to manually refetch

**Options:**
- `fetchPolicy`:
  - `'cache-first'` - Use cache, then network
  - `'network-only'` - Always fetch from network
  - `'cache-and-network'` - Use cache, also fetch
- `variables` - Query variables
- `onCompleted` - Callback when query completes
- `notifyOnNetworkStatusChange` - Update loading on refetch

**Example Usage:**
```typescript
// In TopAgents.tsx
const { loading, data, refetch } = useQuery(GET_AGENTS, {
  fetchPolicy: 'cache-and-network',
  variables: { input: initialInput },
  onCompleted: (data) => {
    setTopAgents(data?.getAgents?.list);
  },
});
```

---

### **2. useMutation Hook**

**Purpose:** Modify data (create, update, delete)

**Pattern:**
```typescript
const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);

// Usage in handler
const likePropertyHandler = async (user: T, id: string) => {
  try {
    await likeTargetProperty({
      variables: { input: id },
    });
    await getPropertiesRefetch({ input: initialInput });
    await sweetTopSmallSuccessAlert('success', 800);
  } catch (err: any) {
    sweetMixinErrorAlert(err.message).then();
  }
};
```

**Returns:**
- Array with mutation function: `[mutationFunction, { loading, error, data }]`
- First element is the function to call
- Second element has loading/error/data states

**Common Pattern:**
1. Call mutation
2. Refetch related queries
3. Show success/error message

**Example:**
```typescript
const [createProperty] = useMutation(CREATE_PROPERTY);

const handleSubmit = async () => {
  try {
    const result = await createProperty({
      variables: { input: propertyData },
    });
    // Handle success
  } catch (err) {
    // Handle error
  }
};
```

---

### **3. useReactiveVar Hook**

**Purpose:** Access reactive variables (global state)

**Pattern:**
```typescript
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';

const user = useReactiveVar(userVar);
```

**Returns:**
- Current value of reactive variable
- Component re-renders when variable changes

**Usage:**
```typescript
// Get user info
const user = useReactiveVar(userVar);

// Check if logged in
if (!user._id) {
  router.push('/');
}

// Use user data
<div>{user.memberNick}</div>
```

---

## 🔄 **Data Flow Patterns**

### **Pattern 1: Query with Local State**

**Flow:**
```
Component mounts
  ↓
useQuery runs
  ↓
Apollo fetches from network
  ↓
onCompleted callback fires
  ↓
setState updates local state
  ↓
Component re-renders with data
```

**Example:**
```typescript
const [topAgents, setTopAgents] = useState<Member[]>([]);

const { data } = useQuery(GET_AGENTS, {
  onCompleted: (data: T) => {
    setTopAgents(data?.getAgents?.list); // Update local state
  },
});

// Render from local state
{topAgents.map(agent => <AgentCard agent={agent} />)}
```

**Why?**
- Separates Apollo data from component state
- Allows local manipulation
- Better control over updates

---

### **Pattern 2: Direct Data Rendering**

**Flow:**
```
Component mounts
  ↓
useQuery runs
  ↓
Apollo fetches data
  ↓
data object updates
  ↓
Component re-renders directly from data
```

**Example:**
```typescript
const { data, loading } = useQuery(GET_PROPERTIES);

if (loading) return <Spinner />;

// Render directly from data
{data?.getProperties?.list.map(property => 
  <PropertyCard property={property} />
)}
```

**Why?**
- Simpler code
- No local state needed
- Direct access to cached data

---

### **Pattern 3: Mutation with Refetch**

**Flow:**
```
User action (click like)
  ↓
Handler calls mutation
  ↓
Mutation executes
  ↓
Refetch related queries
  ↓
UI updates with new data
```

**Example:**
```typescript
const [likeProperty] = useMutation(LIKE_TARGET_PROPERTY);
const { refetch } = useQuery(GET_PROPERTIES);

const handleLike = async (id: string) => {
  await likeProperty({ variables: { input: id } });
  await refetch(); // Refresh the list
};
```

**Why?**
- Ensures UI shows latest data
- Updates all related components
- Keeps cache in sync

---

### **Pattern 4: Reactive Variables**

**Flow:**
```
User logs in
  ↓
Token decoded
  ↓
userVar() updated
  ↓
All components using useReactiveVar(userVar) re-render
  ↓
UI updates everywhere
```

**Example:**
```typescript
// In auth/index.ts
updateUserInfo(jwtToken) {
  const claims = decodeJWT(jwtToken);
  userVar({ // Update reactive variable
    _id: claims._id,
    memberNick: claims.memberNick,
    // ...
  });
}

// In any component
const user = useReactiveVar(userVar);
// Automatically updates when userVar changes
```

**Why?**
- Global state without prop drilling
- Automatic updates
- No manual state management

---

## 🎨 **Code Style & Patterns**

### **1. Query Organization**

**Structure:**
```typescript
/** APOLLO REQUESTS **/
const {
  loading: getAgentsLoading,
  data: getAgentsData,
  error: getAgentsError,
  refetch: getAgentsRefetch,
} = useQuery(GET_AGENTS, {
  // options
});
```

**Naming Convention:**
- `loading`: `{operationName}Loading`
- `data`: `{operationName}Data`
- `error`: `{operationName}Error`
- `refetch`: `{operationName}Refetch`

---

### **2. Mutation Organization**

**Structure:**
```typescript
/** APOLLO REQUESTS **/
const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);
const [createProperty] = useMutation(CREATE_PROPERTY);
```

**Naming:**
- Use descriptive names matching mutation
- Usually same as mutation name (lowercase)

---

### **3. Error Handling Pattern**

**Pattern:**
```typescript
try {
  await mutation({
    variables: { input: data },
  });
  await refetch();
  await sweetTopSmallSuccessAlert('Success!', 800);
} catch (err: any) {
  console.log('ERROR:', err.message);
  sweetMixinErrorAlert(err.message).then();
}
```

**Common Pattern:**
1. Try-catch block
2. Log error
3. Show user-friendly message
4. Refetch on success

---

### **4. Loading States**

**Pattern:**
```typescript
const { loading, data } = useQuery(GET_PROPERTIES);

if (loading) return <Spinner />;
if (!data) return <EmptyState />;

return <PropertyList properties={data.getProperties.list} />;
```

**Or:**
```typescript
const { loading } = useQuery(GET_PROPERTIES);

<Button disabled={loading}>
  {loading ? 'Loading...' : 'Submit'}
</Button>
```

---

## 🔐 **Authentication Flow**

### **How JWT Token is Added**

```
Component calls useQuery/useMutation
  ↓
Apollo Client intercepts
  ↓
Auth Link (apollo/client.ts) runs
  ↓
getHeaders() reads token from localStorage
  ↓
Token added to Authorization header
  ↓
Request sent to backend
```

**Code:**
```typescript
// In apollo/client.ts
const authLink = new ApolloLink((operation, forward) => {
  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      ...getHeaders(), // Adds "Authorization: Bearer {token}"
    },
  }));
  return forward(operation);
});
```

---

## 📊 **Cache Management**

### **Cache Policies**

**1. network-only**
```typescript
useQuery(GET_PROPERTIES, {
  fetchPolicy: 'network-only', // Always fetch fresh
});
```
- **Use when:** Data changes frequently, need latest
- **Example:** Property list, user profile

**2. cache-and-network**
```typescript
useQuery(GET_AGENTS, {
  fetchPolicy: 'cache-and-network', // Show cache, also fetch
});
```
- **Use when:** Show cached data immediately, update in background
- **Example:** Homepage lists

**3. cache-first** (default)
```typescript
useQuery(GET_PROPERTY, {
  fetchPolicy: 'cache-first', // Use cache if available
});
```
- **Use when:** Data rarely changes
- **Example:** Static content

---

### **Cache Updates**

**Manual Refetch:**
```typescript
const { refetch } = useQuery(GET_PROPERTIES);

// Later...
await refetch({ input: newFilter });
```

**After Mutation:**
```typescript
const [createProperty] = useMutation(CREATE_PROPERTY);
const { refetch } = useQuery(GET_PROPERTIES);

await createProperty({ variables: { input: data } });
await refetch(); // Update cache
```

---

## 🌐 **Network Layer**

### **HTTP Requests (Queries/Mutations)**

**Flow:**
```
Component
  ↓
Apollo Client
  ↓
Auth Link (adds JWT)
  ↓
HTTP Link
  ↓
POST to GraphQL endpoint
  ↓
Backend processes
  ↓
Response returned
  ↓
Apollo caches data
  ↓
Component receives data
```

**Endpoint:** `process.env.REACT_APP_API_GRAPHQL_URL`

---

### **WebSocket (Subscriptions)**

**Flow:**
```
Component subscribes
  ↓
Apollo Client
  ↓
Split Link detects subscription
  ↓
WebSocket Link
  ↓
WebSocket connection
  ↓
Real-time updates
  ↓
Component receives updates
```

**Endpoint:** `process.env.REACT_APP_API_WS`

**Use Cases:**
- Chat messages
- Live notifications
- Real-time updates

---

## 📁 **File Organization**

### **Query/Mutation Files**

```
apollo/
├── client.ts           # Apollo Client setup
├── store.ts            # Reactive variables
├── user/
│   ├── query.ts        # User queries (GET_*)
│   └── mutation.ts     # User mutations (CREATE_*, UPDATE_*, etc.)
└── admin/
    ├── query.ts        # Admin queries
    └── mutation.ts     # Admin mutations
```

**Pattern:**
- Queries: `GET_*` (GET_AGENTS, GET_PROPERTIES)
- Mutations: Action verbs (CREATE_PROPERTY, UPDATE_MEMBER, LIKE_TARGET_PROPERTY)

---

## 🎯 **Common Patterns Summary**

### **1. List Component Pattern**
```typescript
const [items, setItems] = useState([]);

const { data, refetch } = useQuery(GET_ITEMS, {
  onCompleted: (data) => setItems(data.getItems.list),
});

const [likeItem] = useMutation(LIKE_ITEM);

const handleLike = async (id) => {
  await likeItem({ variables: { input: id } });
  await refetch();
};
```

### **2. Detail Component Pattern**
```typescript
const { data, loading } = useQuery(GET_ITEM, {
  variables: { input: id },
  fetchPolicy: 'network-only',
});

if (loading) return <Spinner />;
return <ItemDetail item={data.getItem} />;
```

### **3. Form Component Pattern**
```typescript
const [formData, setFormData] = useState(initialValues);
const [createItem] = useMutation(CREATE_ITEM);

const handleSubmit = async () => {
  await createItem({ variables: { input: formData } });
  router.push('/success');
};
```

### **4. Authentication Pattern**
```typescript
const user = useReactiveVar(userVar);

useEffect(() => {
  if (!user._id) router.push('/');
}, [user]);
```

---

## 🔍 **Debugging Tips**

### **1. Check Network Tab**
- See actual GraphQL requests
- Check variables sent
- View responses

### **2. Apollo DevTools**
- Install Apollo DevTools browser extension
- View cache contents
- Inspect queries/mutations

### **3. Console Logs**
```typescript
const { data } = useQuery(GET_PROPERTIES);
console.log('Properties data:', data);
```

### **4. Error Handling**
```typescript
const { error } = useQuery(GET_PROPERTIES);
if (error) {
  console.log('GraphQL errors:', error.graphQLErrors);
  console.log('Network error:', error.networkError);
}
```

---

## 📚 **Key Takeaways**

1. **Single Source of Truth**: Apollo Cache
2. **Automatic Caching**: Data cached automatically
3. **Reactive Updates**: Components update when data changes
4. **Type Safety**: TypeScript + GraphQL types
5. **Declarative**: Describe what you need, Apollo handles how
6. **Global State**: Reactive variables for app-wide state
7. **Error Handling**: Built-in error handling
8. **Loading States**: Automatic loading indicators

---

## 🎓 **Best Practices**

1. ✅ Use `fetchPolicy` appropriately
2. ✅ Handle loading and error states
3. ✅ Refetch after mutations
4. ✅ Use reactive variables for global state
5. ✅ Organize queries/mutations in separate files
6. ✅ Use TypeScript types for variables
7. ✅ Show user-friendly error messages
8. ✅ Cache data when appropriate

---

**This architecture provides a clean, type-safe, and efficient way to manage data flow in your Next.js application!** 🚀
