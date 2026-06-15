// Polyfill for AbortSignal.any (necesario en React Native/Hermes)
if (typeof AbortSignal !== 'undefined' && !AbortSignal.any) {
  AbortSignal.any = function (signals: AbortSignal[]) {
    const controller = new AbortController();
    for (const signal of signals) {
      if (signal.aborted) {
        controller.abort(signal.reason);
        return controller.signal;
      }
      signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
    }
    return controller.signal;
  };
}

import { initializeApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

const firebaseConfig = {
  apiKey: "AIzaSyBW0D56m5Hn7sSb-mQLJ2Yh1SWIlkd6Zxg",
  authDomain: "stylist-app-c78f7.firebaseapp.com",
  projectId: "stylist-app-c78f7",
  storageBucket: "stylist-app-c78f7.firebasestorage.app",
  messagingSenderId: "833476604975",
  appId: "1:833476604975:web:a1eb23448b4ef8922602da",
  measurementId: "G-MMS8FRJB5J"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize AI Logic service (using Gemini Developer API backend)
const ai = getAI(app, { backend: new GoogleAIBackend() });

// Create a generative model for structured JSON output
export const jsonModel = getGenerativeModel(ai, {
  model: "gemini-2.5-flash-lite",
  generationConfig: {
    responseMimeType: "application/json",
    temperature: 0.7,
  }
});
