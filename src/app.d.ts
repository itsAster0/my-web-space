// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    interface Platform {
      cf?: {
        country?: string;
        colo?: string;
      };
      env?: {
        ANALYTICS?: {
          writeDataPoint(event?: {
            indexes?: (ArrayBuffer | string | null)[];
            doubles?: number[];
            blobs?: (ArrayBuffer | string | null)[];
          }): void;
        };
      };
    }
  }
}

export {};
