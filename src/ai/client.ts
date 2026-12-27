import { AiConnect } from '@tensorpass/aiconnect';
import { SITE_KEY } from '../config.ts';

// One client for the page (React quickstart). The sign-in windows return to callback.html, so they never load the app.
export const client = new AiConnect({ siteKey: SITE_KEY, signInCallback: '/callback.html' });
