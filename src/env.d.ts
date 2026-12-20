/// <reference path="../.astro/types.d.ts" />

declare module 'virtual:anify-dash/config' {
  export const dashConfig: import('./lib/config').ResolvedDashConfig;
}

declare namespace App {
  interface Locals {
    currentUser?: import('./lib/types').PublicUserRecord;
    userApiToken?: string;
    dashBasePath?: string;
    dashHost?: import('./lib/types').DashHostBridge;
  }
}
