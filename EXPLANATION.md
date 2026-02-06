# 📚 Simple Explanation: Authentication & Apollo Client

## 🎯 PART 1: Local Variables vs Reactive Variables

### **Local Variables (Normal Variables)**
Think of a local variable like a **notebook on your desk**.

```javascript
let userName = "John";
```

- **Only YOU can see it** (only the function/component that created it)
- When you change it, **nothing else knows**
- It's like writing in your private notebook
- When the function ends, it's gone

**Example:**
```javascript
function login() {
  let token = "abc123";  // Only exists inside this function
  // When function ends, token is gone
}
```

### **Reactive Variables (Apollo's Special Variables)**
Think of a reactive variable like a **big whiteboard everyone can see**.

```javascript
const userVar = makeVar({ name: '' });
```

- **EVERYONE can see it** (all components in your app)
- When you change it, **everyone automatically knows**
- It's like writing on a shared whiteboard
- Components "watch" it and update automatically

**Example:**
```javascript
// In store.ts
export const userVar = makeVar({ name: '' });

// In Component A
userVar({ name: 'John' });  // Change it here

// In Component B (automatically knows!)
const user = useReactiveVar(userVar);
console.log(user.name);  // "John" - automatically updated!
```

**Why use reactive variables?**
- Share data across the whole app
- When user logs in, ALL components know instantly
- No need to pass data through many components

---

## 🔌 PART 2: `apollo/client.ts` - Line by Line

This file creates the **connection** between your app and the backend server.

### **Lines 1-10: Imports and Setup**

```typescript
import { useMemo } from 'react';
```
**What it does:** React hook to remember values (optimization)

```typescript
import { ApolloClient, ApolloLink, InMemoryCache, split, from, NormalizedCacheObject } from '@apollo/client';
```
**What it does:** Import Apollo tools
- `ApolloClient` = The main client (like a phone)
- `ApolloLink` = Connection chain (like phone cables)
- `InMemoryCache` = Memory storage (like a notebook)
- `split` = Route different requests
- `from` = Combine multiple links

```typescript
import createUploadLink from 'apollo-upload-client/public/createUploadLink.js';
```
**What it does:** Allows uploading files (images, etc.)

```typescript
import { WebSocketLink } from '@apollo/client/link/ws';
```
**What it does:** Real-time connection (for chat, live updates)

```typescript
import { getMainDefinition } from '@apollo/client/utilities';
```
**What it does:** Helper to check what type of request it is

```typescript
import { onError } from '@apollo/client/link/error';
```
**What it does:** Catches errors from API calls

```typescript
import { getJwtToken } from '../libs/auth';
```
**What it does:** Gets the login token from storage

```typescript
import { TokenRefreshLink } from 'apollo-link-token-refresh';
```
**What it does:** Automatically refreshes expired tokens

```typescript
let apolloClient: ApolloClient<NormalizedCacheObject>;
```
**What it does:** Creates a variable to store the client (but doesn't create it yet)

---

### **Lines 12-18: getHeaders() Function**

```typescript
function getHeaders() {
	const headers = {} as HeadersInit;
	const token = getJwtToken();
	if (token) headers['Authorization'] = `Bearer ${token}`;
	return headers;
}
```

**What it does:** Creates headers for API requests

**Line by line:**
1. `const headers = {}` - Create empty object
2. `const token = getJwtToken()` - Get token from localStorage
3. `if (token)` - If token exists...
4. `headers['Authorization'] = 'Bearer ${token}'` - Add "Bearer abc123" to headers
5. `return headers` - Send headers back

**Why?** Every API request needs to prove you're logged in. This adds your token.

**Example:**
```
Before: {}
After: { Authorization: "Bearer abc123xyz" }
```

---

### **Lines 20-29: Token Refresh Link**

```typescript
const tokenRefreshLink = new TokenRefreshLink({
	accessTokenField: 'accessToken',
	isTokenValidOrUndefined: () => {
		return true;
	},
	fetchAccessToken: () => {
		return null;
	},
});
```

**What it does:** Sets up automatic token refresh (but not fully implemented)

**Line by line:**
1. `accessTokenField: 'accessToken'` - Token field name
2. `isTokenValidOrUndefined: () => true` - Always says token is valid (for now)
3. `fetchAccessToken: () => null` - Should refresh token, but returns null (not implemented)

**Why?** Tokens expire. This would refresh them automatically. Currently disabled.

---

### **Lines 31-84: createIsomorphicLink() Function**

This is the **MOST IMPORTANT** function. It creates the connection chain.

```typescript
function createIsomorphicLink() {
	if (typeof window !== 'undefined') {
		// Only run in browser, not on server
```

**What it does:** Checks if we're in browser (not server-side)

---

#### **Lines 33-42: Auth Link**

```typescript
const authLink = new ApolloLink((operation, forward) => {
	operation.setContext(({ headers = {} }) => ({
		headers: {
			...headers,
			...getHeaders(),
		},
	}));
	console.warn('requesting.. ', operation);
	return forward(operation);
});
```

**What it does:** Adds authentication token to EVERY request

**Line by line:**
1. `new ApolloLink(...)` - Create a link in the chain
2. `operation.setContext(...)` - Modify the request
3. `headers: { ...headers, ...getHeaders() }` - Add token to headers
4. `console.warn(...)` - Log what's being requested
5. `return forward(operation)` - Send request to next link

**Why?** Every API call needs your token. This adds it automatically.

**Flow:**
```
Request comes in → Add token → Send to next link
```

---

#### **Lines 44-47: Upload Link**

```typescript
const link = new createUploadLink({
	uri: process.env.REACT_APP_API_GRAPHQL_URL,
});
```

**What it does:** Creates the main HTTP connection

**Line by line:**
1. `createUploadLink(...)` - Create link that can upload files
2. `uri: process.env.REACT_APP_API_GRAPHQL_URL` - Use API URL from environment

**Why?** This is the actual connection to your backend server.

**Example:**
```
uri = "https://api.nestar.com/graphql"
```

---

#### **Lines 49-59: WebSocket Link**

```typescript
const wsLink = new WebSocketLink({
	uri: process.env.REACT_APP_API_WS ?? 'ws://127.0.0.1:3007',
	options: {
		reconnect: false,
		timeout: 30000,
		connectionParams: () => {
			return { headers: getHeaders() };
		},
	},
});
```

**What it does:** Creates real-time connection for chat/live updates

**Line by line:**
1. `new WebSocketLink(...)` - Create WebSocket connection
2. `uri: ...` - WebSocket URL (or default)
3. `reconnect: false` - Don't auto-reconnect
4. `timeout: 30000` - Wait 30 seconds max
5. `connectionParams: () => ({ headers: getHeaders() })` - Send token when connecting

**Why?** Regular HTTP = ask and get answer. WebSocket = stay connected, get updates instantly.

**Example:**
- HTTP: "Do you have new messages?" → "Yes, here are 3"
- WebSocket: Connected → "New message!" (instantly)

---

#### **Lines 61-71: Error Link**

```typescript
const errorLink = onError(({ graphQLErrors, networkError, response }) => {
	if (graphQLErrors) {
		graphQLErrors.map(({ message, locations, path, extensions }) =>
			console.log(`[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`),
		);
	}
	if (networkError) console.log(`[Network error]: ${networkError}`);
	if (networkError?.statusCode === 401) {
		// Handle unauthorized (not implemented)
	}
});
```

**What it does:** Catches and logs errors

**Line by line:**
1. `onError(...)` - Catch errors
2. `if (graphQLErrors)` - If GraphQL error (wrong query, etc.)
3. `graphQLErrors.map(...)` - Log each error
4. `if (networkError)` - If network error (no internet, etc.)
5. `console.log(...)` - Log the error
6. `if (networkError?.statusCode === 401)` - If unauthorized (token expired)

**Why?** Helps debug problems. Shows what went wrong.

---

#### **Lines 73-80: Split Link**

```typescript
const splitLink = split(
	({ query }) => {
		const definition = getMainDefinition(query);
		return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
	},
	wsLink,
	authLink.concat(link),
);
```

**What it does:** Routes requests to correct connection

**Line by line:**
1. `split(...)` - Route based on condition
2. `({ query }) => {...}` - Check the request type
3. `getMainDefinition(query)` - Get request details
4. `definition.operation === 'subscription'` - Is it a subscription?
5. `wsLink` - If YES → Use WebSocket
6. `authLink.concat(link)` - If NO → Use HTTP

**Why?** Subscriptions need WebSocket. Queries/mutations need HTTP.

**Flow:**
```
Request comes in
  ↓
Is it subscription?
  ↓ YES → WebSocket
  ↓ NO  → HTTP
```

---

#### **Line 82: Combine All Links**

```typescript
return from([errorLink, tokenRefreshLink, splitLink]);
```

**What it does:** Combines all links in order

**Why?** Requests go through: Error handling → Token refresh → Route to HTTP/WebSocket

**Flow:**
```
Request → Error Link → Token Refresh → Split → HTTP or WebSocket
```

---

### **Lines 86-93: createApolloClient() Function**

```typescript
function createApolloClient() {
	return new ApolloClient({
		ssrMode: typeof window === 'undefined',
		link: createIsomorphicLink(),
		cache: new InMemoryCache(),
		resolvers: {},
	});
}
```

**What it does:** Creates the Apollo Client

**Line by line:**
1. `new ApolloClient({...})` - Create the client
2. `ssrMode: typeof window === 'undefined'` - Server-side mode? (true on server, false in browser)
3. `link: createIsomorphicLink()` - Use our connection chain
4. `cache: new InMemoryCache()` - Create memory cache
5. `resolvers: {}` - No custom resolvers

**Why?** This is the main client that does everything.

---

### **Lines 95-102: initializeApollo() Function**

```typescript
export function initializeApollo(initialState = null) {
	const _apolloClient = apolloClient ?? createApolloClient();
	if (initialState) _apolloClient.cache.restore(initialState);
	if (typeof window === 'undefined') return _apolloClient;
	if (!apolloClient) apolloClient = _apolloClient;

	return _apolloClient;
}
```

**What it does:** Creates client only once (singleton pattern)

**Line by line:**
1. `const _apolloClient = apolloClient ?? createApolloClient()` - Use existing or create new
2. `if (initialState)` - If we have cached data...
3. `_apolloClient.cache.restore(initialState)` - Restore it
4. `if (typeof window === 'undefined')` - If on server...
5. `return _apolloClient` - Return it (don't save)
6. `if (!apolloClient)` - If we don't have a saved client...
7. `apolloClient = _apolloClient` - Save it
8. `return _apolloClient` - Return it

**Why?** Only create ONE client. Reuse it everywhere.

---

### **Lines 104-106: useApollo() Hook**

```typescript
export function useApollo(initialState: any) {
	return useMemo(() => initializeApollo(initialState), [initialState]);
}
```

**What it does:** React hook to get Apollo client

**Line by line:**
1. `useMemo(...)` - Remember the client
2. `initializeApollo(initialState)` - Get/create client
3. `[initialState]` - Only recreate if initialState changes

**Why?** React hook to use in components.

---

## 🔐 PART 3: `libs/auth/index.ts` - Line by Line

This file handles **login, signup, and user management**.

### **Lines 1-6: Imports**

```typescript
import decodeJWT from 'jwt-decode';
```
**What it does:** Decode JWT token to read user info

```typescript
import { initializeApollo } from '../../apollo/client';
```
**What it does:** Get Apollo client to make API calls

```typescript
import { userVar } from '../../apollo/store';
```
**What it does:** Get reactive variable to store user info

```typescript
import { CustomJwtPayload } from '../types/customJwtPayload';
```
**What it does:** TypeScript type for user data

```typescript
import { sweetMixinErrorAlert } from '../sweetAlert';
```
**What it does:** Show error popups

```typescript
import { LOGIN, SIGN_UP } from '../../apollo/user/mutation';
```
**What it does:** GraphQL mutations for login/signup

---

### **Lines 8-12: getJwtToken() Function**

```typescript
export function getJwtToken(): any {
	if (typeof window !== 'undefined') {
		return localStorage.getItem('accessToken') ?? '';
	}
}
```

**What it does:** Gets token from browser storage

**Line by line:**
1. `if (typeof window !== 'undefined')` - Check if in browser
2. `localStorage.getItem('accessToken')` - Get token from storage
3. `?? ''` - , return empty stringIf null

**Why?** Token is stored in browser. Need to check if browser exists first.

**Example:**
```
localStorage has: { accessToken: "abc123" }
Returns: "abc123"
```

---

### **Lines 14-16: setJwtToken() Function**

```typescript
export function setJwtToken(token: string) {
	localStorage.setItem('accessToken', token);
}
```

**What it does:** Saves token to browser storage

**Line by line:**
1. `localStorage.setItem('accessToken', token)` - Save token

**Why?** Need to save token so user stays logged in after refresh.

---

### **Lines 18-31: logIn() Function**

```typescript
export const logIn = async (nick: string, password: string): Promise<void> => {
	try {
		const { jwtToken } = await requestJwtToken({ nick, password });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err) {
		console.warn('login err', err);
		logOut();
		throw new Error('Login Err');
	}
};
```

**What it does:** Main login function

**Line by line:**
1. `async (nick, password)` - Takes username and password
2. `try { ... }` - Try to login
3. `const { jwtToken } = await requestJwtToken(...)` - Get token from server
4. `if (jwtToken)` - If we got a token...
5. `updateStorage({ jwtToken })` - Save to localStorage
6. `updateUserInfo(jwtToken)` - Update reactive variable
7. `catch (err)` - If error...
8. `logOut()` - Clear everything
9. `throw new Error(...)` - Tell caller it failed

**Flow:**
```
User clicks login
  ↓
Send username/password to server
  ↓
Server returns token
  ↓
Save token to localStorage
  ↓
Update userVar (reactive variable)
  ↓
All components now know user is logged in!
```

---

### **Lines 33-65: requestJwtToken() Function**

```typescript
const requestJwtToken = async ({
	nick,
	password,
}: {
	nick: string;
	password: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: LOGIN,
			variables: { input: { memberNick: nick, memberPassword: password } },
			fetchPolicy: 'network-only',
		});

		console.log('---------- login ----------');
		const { accessToken } = result?.data?.login;

		return { jwtToken: accessToken };
	} catch (err: any) {
		console.log('request token err', err.graphQLErrors);
		switch (err.graphQLErrors[0].message) {
			case 'Definer: login and password do not match':
				await sweetMixinErrorAlert('Please check your password again');
				break;
			case 'Definer: user has been blocked!':
				await sweetMixinErrorAlert('User has been blocked!');
				break;
		}
		throw new Error('token error');
	}
};
```

**What it does:** Actually calls the server to login

**Line by line:**
1. `const apolloClient = await initializeApollo()` - Get Apollo client
2. `apolloClient.mutate({...})` - Send mutation (change data)
3. `mutation: LOGIN` - Use LOGIN mutation
4. `variables: { input: { memberNick: nick, memberPassword: password } }` - Send username/password
5. `fetchPolicy: 'network-only'` - Always get fresh data (don't use cache)
6. `const { accessToken } = result?.data?.login` - Extract token from response
7. `return { jwtToken: accessToken }` - Return token
8. `catch (err)` - If error...
9. `switch (err.graphQLErrors[0].message)` - Check error type
10. Show appropriate error message
11. `throw new Error(...)` - Tell caller it failed

**Why?** This is the actual API call. Separated for clarity.

---

### **Lines 67-80: signUp() Function**

```typescript
export const signUp = async (nick: string, password: string, phone: string, type: string): Promise<void> => {
	try {
		const { jwtToken } = await requestSignUpJwtToken({ nick, password, phone, type });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err) {
		console.warn('login err', err);
		logOut();
		throw new Error('Login Err');
	}
};
```

**What it does:** Same as login, but for new users

**Line by line:** Same as login, but calls `requestSignUpJwtToken` instead

---

### **Lines 82-120: requestSignUpJwtToken() Function**

**What it does:** Same as `requestJwtToken`, but for signup

**Difference:** Sends more info (phone, type) and uses SIGN_UP mutation

---

### **Lines 122-125: updateStorage() Function**

```typescript
export const updateStorage = ({ jwtToken }: { jwtToken: any }) => {
	setJwtToken(jwtToken);
	window.localStorage.setItem('login', Date.now().toString());
};
```

**What it does:** Saves token and login timestamp

**Line by line:**
1. `setJwtToken(jwtToken)` - Save token
2. `localStorage.setItem('login', Date.now().toString())` - Save login time

**Why?** Track when user logged in (useful for analytics)

---

### **Lines 127-154: updateUserInfo() Function**

```typescript
export const updateUserInfo = (jwtToken: any) => {
	if (!jwtToken) return false;

	const claims = decodeJWT<CustomJwtPayload>(jwtToken);
	userVar({
		_id: claims._id ?? '',
		memberType: claims.memberType ?? '',
		memberStatus: claims.memberStatus ?? '',
		memberAuthType: claims.memberAuthType,
		memberPhone: claims.memberPhone ?? '',
		memberNick: claims.memberNick ?? '',
		memberFullName: claims.memberFullName ?? '',
		memberImage:
			claims.memberImage === null || claims.memberImage === undefined
				? '/img/profile/defaultUser.svg'
				: `${claims.memberImage}`,
		memberAddress: claims.memberAddress ?? '',
		memberDesc: claims.memberDesc ?? '',
		memberProperties: claims.memberProperties,
		memberRank: claims.memberRank,
		memberArticles: claims.memberArticles,
		memberPoints: claims.memberPoints,
		memberLikes: claims.memberLikes,
		memberViews: claims.memberViews,
		memberWarnings: claims.memberWarnings,
		memberBlocks: claims.memberBlocks,
	});
};
```

**What it does:** Updates reactive variable with user info

**Line by line:**
1. `if (!jwtToken) return false` - If no token, stop
2. `const claims = decodeJWT<CustomJwtPayload>(jwtToken)` - Decode token to get user info
3. `userVar({...})` - Update reactive variable with all user data
4. `claims._id ?? ''` - Use ID from token, or empty string if null
5. `memberImage: claims.memberImage === null ? '/img/profile/defaultUser.svg' : ...` - Use default image if none

**Why?** Token contains user info. Decode it and store in reactive variable so all components can access it.

**Flow:**
```
Token: "eyJhbGc..." (encrypted)
  ↓
Decode
  ↓
Get user info: { _id: "123", name: "John", ... }
  ↓
Update userVar
  ↓
All components automatically update!
```

---

### **Lines 156-159: logOut() Function**

```typescript
export const logOut = () => {
	deleteStorage();
	deleteUserInfo();
};
```

**What it does:** Logs user out

**Line by line:**
1. `deleteStorage()` - Remove token from localStorage
2. `deleteUserInfo()` - Clear reactive variable

---

### **Lines 161-164: deleteStorage() Function**

```typescript
const deleteStorage = () => {
	localStorage.removeItem('accessToken');
	window.localStorage.setItem('logout', Date.now().toString());
};
```

**What it does:** Removes token and saves logout time

---

### **Lines 166-187: deleteUserInfo() Function**

```typescript
const deleteUserInfo = () => {
	userVar({
		_id: '',
		memberType: '',
		// ... all empty
	});
};
```

**What it does:** Clears reactive variable (sets everything to empty)

**Why?** When user logs out, clear all user data.

---

## 🎬 PART 4: ZOOM OUT - The Big Picture

### **What Happens When User Logs In?**

```
1. User types username/password
   ↓
2. Clicks "Login" button
   ↓
3. logIn() function called
   ↓
4. requestJwtToken() sends GraphQL mutation
   ↓
5. Apollo Client adds token to request (from authLink)
   ↓
6. Request goes through: Error Link → Token Refresh → HTTP Link
   ↓
7. Server receives request
   ↓
8. Server checks username/password
   ↓
9. Server returns JWT token
   ↓
10. updateStorage() saves token to localStorage
   ↓
11. updateUserInfo() decodes token and updates userVar
   ↓
12. All components using useReactiveVar(userVar) automatically update
   ↓
13. User sees "Welcome, John!" everywhere
```

### **What Happens When User Makes Any API Call?**

```
1. Component calls Apollo query/mutation
   ↓
2. Apollo Client intercepts request
   ↓
3. authLink adds token from localStorage
   ↓
4. Request goes through error handling
   ↓
5. split() checks: subscription? → WebSocket, else → HTTP
   ↓
6. Request sent to server with token
   ↓
7. Server validates token
   ↓
8. Server returns data
   ↓
9. Apollo caches data
   ↓
10. Component receives data and updates
```

### **Why This Architecture?**

1. **Apollo Client** = Handles all API communication
2. **Reactive Variables** = Share user state everywhere
3. **Auth Functions** = Centralized login/logout logic
4. **Links** = Chain of operations (auth, errors, routing)

**Benefits:**
- ✅ Token automatically added to every request
- ✅ User state shared across entire app
- ✅ Components update automatically
- ✅ Clean separation of concerns

---

## 🎓 Summary

### **Key Concepts:**

1. **Local Variable** = Private notebook (only one function sees it)
2. **Reactive Variable** = Shared whiteboard (everyone sees it, auto-updates)
3. **Apollo Client** = Phone that calls the server
4. **Links** = Chain of operations (auth, errors, routing)
5. **JWT Token** = ID card proving you're logged in
6. **GraphQL** = Language to talk to server

### **File Purposes:**

- **`apollo/client.ts`** = Sets up connection to server
- **`libs/auth/index.ts`** = Handles login/logout
- **`apollo/store.ts`** = Creates reactive variables

### **Flow:**

Login → Get Token → Save Token → Decode Token → Update Reactive Variable → All Components Know User is Logged In!

---

**You now understand how authentication and Apollo Client work! 🎉**
