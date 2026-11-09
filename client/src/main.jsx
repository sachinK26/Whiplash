import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { store } from './store/store.js';
import App from './App.jsx';
import './index.css';

/**
 * TanStack QueryClient
 * ─────────────────────────────────────────────────────────────────
 * staleTime  : 60 s  — data is considered fresh for 60 seconds,
 *              so the same query won't re-fetch on every component mount.
 * retry      : 1     — re-try failed requests once before surfacing the error.
 * refetchOnWindowFocus: false — avoids surprise re-fetches when the
 *              user switches browser tabs.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,         // 60 seconds
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Redux for global auth / UI state */}
    <Provider store={store}>
      {/* TanStack Query for all server-state (Spotify data, reviews, etc.) */}
      <QueryClientProvider client={queryClient}>
        <App />
        {/* DevTools panel (only bundled in development) */}
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>
);

