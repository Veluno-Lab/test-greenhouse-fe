import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ApiError } from './api/client';
import { SessionProvider } from './api/session';
import App from './App';
import './lib/theme';
import './styles/ds.css';
import './styles/erp.css';
import './styles/app.css';
import './styles/theme-black.css';
import './styles/theme-blue.css';
import './styles/theme-red.css';

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, refetchOnWindowFocus: true, retry: (n, e) => n < 1 && !(e instanceof ApiError && e.status >= 400 && e.status < 500) } } });
createRoot(document.getElementById('root')!).render(<StrictMode><QueryClientProvider client={qc}><BrowserRouter><SessionProvider><App /></SessionProvider></BrowserRouter></QueryClientProvider></StrictMode>);
