import { useMemo } from 'react'; // react hook, remember vals
import { ApolloClient, ApolloLink, InMemoryCache, split, from, NormalizedCacheObject } from '@apollo/client';
import createUploadLink from 'apollo-upload-client/public/createUploadLink.js'; // for uploading files
import { WebSocketLink } from '@apollo/client/link/ws'; // Real time connection
import { getMainDefinition } from '@apollo/client/utilities'; // helps to know the type of req
import { onError } from '@apollo/client/link/error'; // catches errs from API calls
import { getJwtToken } from '../libs/auth'; // gets the login token from storage
import { TokenRefreshLink } from 'apollo-link-token-refresh'; // auto refresh expired tokens
import { sweetErrorAlert } from '../libs/sweetAlert';
import { socketVar } from './store';
let apolloClient: ApolloClient<NormalizedCacheObject>; // Creates a variable to store the client ???

// CREATE HEADERS FOR API REQUESTS //
function getHeaders() {
	const headers = {} as HeadersInit; // create empty obj
	const token = getJwtToken(); // getToken from local storage
	// @ts-ignore
	if (token) headers['Authorization'] = `Bearer ${token}`; // add bearer to headers if token exists
	return headers; // add jwt token to reqs so that backend can recognize us.
}

const tokenRefreshLink = new TokenRefreshLink({
	// reshresh token when its expired in front end
	accessTokenField: 'accessToken',
	isTokenValidOrUndefined: () => {
		return true; /// ????
	}, // @ts-ignore
	fetchAccessToken: () => {
		// execute refresh token
		return null;
	},
});

// Custom WebSocket client
class LoggingWebSocket {
	private socket: WebSocket;

	constructor(url: string) {
		this.socket = new WebSocket(`${url}?token=${getJwtToken()}`);
		socketVar(this.socket);

		this.socket.onopen = () => {
			console.log('WebSocket connection!');
		};

		this.socket.onmessage = (msg) => {
			console.log('WebSocket message:', msg.data);
		};

		this.socket.onerror = (error) => {
			console.log('WebSocket, error:', error);
		};
	}

	send(data: string | ArrayBuffer | SharedArrayBuffer | Blob | ArrayBufferView) {
		this.socket.send(data);
	}

	close() {
		this.socket.close();
	}
}

// Every API call needs your token. This adds it automatically.//
function createIsomorphicLink() {
	// * Checks if we're in browser  // pipline for server
	if (typeof window !== 'undefined') {
		const authLink = new ApolloLink((operation, forward) => {
			operation.setContext(({ headers = {} }) => ({
				headers: {
					...headers,
					...getHeaders(),
				},
			}));
			console.warn('requesting.. ', operation);
			return forward(operation); // Adds authentication token to EVERY request
		});

		// @ts-ignore
		const link = new createUploadLink({
			// Create link that can upload files
			uri: process.env.REACT_APP_API_GRAPHQL_URL,
		}); // connection to your backend server.

		/* WEBSOCKET SUBSCRIPTION LINK */
		const wsLink = new WebSocketLink({
			// WebSocket connection
			uri: process.env.REACT_APP_API_WS ?? 'ws://127.0.0.1:3007',
			options: {
				reconnect: false, //  Don't auto-reconnect
				timeout: 30000, // Wait 30 seconds max
				connectionParams: () => {
					return { headers: getHeaders() }; // Send token when connecting
				}, // websocket messages right away appeared.
			},
			webSocketImpl: LoggingWebSocket,
		});

		// Catches and logs errors
		const errorLink = onError(({ graphQLErrors, networkError, response }) => {
			if (graphQLErrors) {
				graphQLErrors.map(({ message, locations, path, extensions }) => {
					console.log(`[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`);
					if (!message.includes('input')) sweetErrorAlert(message);
				});
			}
			if (networkError) console.log(`[Network error]: ${networkError}`);
			// @ts-ignore
			if (networkError?.statusCode === 401) {
			}
		});

		const splitLink = split(
			({ query }) => {
				const definition = getMainDefinition(query);
				return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
			},
			wsLink,
			authLink.concat(link), // Subscriptions need WebSocket. Queries/mutations need HTTP.
		);
		// Request comes in
		//   ↓
		// Is it subscription?
		//   ↓ YES → WebSocket
		//   ↓ NO  → HTTP

		return from([errorLink, tokenRefreshLink, splitLink]);
	}
}

// Creates the Apollo Client //
function createApolloClient() {
	return new ApolloClient({
		ssrMode: typeof window === 'undefined',
		link: createIsomorphicLink(),
		cache: new InMemoryCache(),
		resolvers: {},
	});
}

// When the page loads first time (in the browser)
// → Apollo Client is created once.
// After that
// → the same Apollo Client is used continuously
// (for all queries and cache reads).
export function initializeApollo(initialState = null) {
	const _apolloClient = apolloClient ?? createApolloClient(); // Use existing or create new
	if (initialState) _apolloClient.cache.restore(initialState); // If we have cached data...,   Restore it
	if (typeof window === 'undefined') return _apolloClient; // If on server..., Return it (don't save) ???
	if (!apolloClient) apolloClient = _apolloClient; // If we don't have a saved client..., Save it

	return _apolloClient;
}

// React hook to get Apollo client
export function useApollo(initialState: any) {
	return useMemo(() => initializeApollo(initialState), [initialState]);
} // React hook to use in components.

/**
import { ApolloClient, InMemoryCache, createHttpLink } from "@apollo/client";

// No Subscription required for develop process

const httpLink = createHttpLink({
  uri: "http://localhost:3007/graphql",
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});

export default client;
*/

// /// What this file builds

// It builds one Apollo Client with:

// JWT added to every request

// file upload support

// websocket for subscriptions

// error handling

// (future) token refresh

// Flow when a request happens

// A component runs a query / mutation.

// It goes through this chain:

// → error link
// → token refresh link
// → split logic

// Split decides:

// subscription → WebSocket

// normal query / mutation → HTTP

// Before HTTP request is sent:

// → JWT is read from localStorage
// → added to headers as Authorization

// Request is sent to your GraphQL server.

// Why let apolloClient at the top

// It stores the single browser instance of Apollo Client.

// Why this line exists

// if (typeof window === 'undefined') return _apolloClient;

// Because on the server:

// many users share the same Node process

// so the client must NOT be saved globally

// → server gets a temporary client
// → browser keeps one global client

// In one picture (mental model)

// Browser → one Apollo Client, reused

// Server → new Apollo Client per request

// Every operation passes through the link pipeline

// JWT is attached automatically before sending

// Important note (your code)

// isTokenValidOrUndefined() always returns true,
// so your refresh link currently does nothing.
