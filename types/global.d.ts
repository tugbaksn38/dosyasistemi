// src/types/global.d.ts
export {};

declare global {
  interface Window {
    google: {
      accounts: {
        oauth2: {
          initTokenClient: (config: unknown) => unknown;
          hasGrantedAllScopes: (token: unknown, ...scopes: string[]) => boolean;
        };
      };
      picker: {
        PickerBuilder: unknown;
        ViewId: {
          DOCS: unknown;
        };
        Action: {
          PICKED: unknown;
        };
      };
    };
    gapi: unknown;
  }
}