/**
 * Type definitions for Netlify global object
 */

declare global {
  const Netlify: {
    env: {
      get(key: string): string | undefined;
      set(key: string, value: string): void;
    };
  };
}

export {};

