import { AsyncLocalStorage } from 'node:async_hooks';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const runtimeEnvStorage = new AsyncLocalStorage<Record<string, string>>();
let cfWorkersEnvPromise: Promise<Record<string, unknown> | null> | null = null;

export function getCloudflareWorkersEnv(): Promise<Record<string, unknown> | null> {
  if (!cfWorkersEnvPromise) {
    cfWorkersEnvPromise = (async () => {
      try {
        const modName = 'cloudflare:workers';
        const mod = (await import(/* @vite-ignore */ modName)) as {
          env?: Record<string, unknown>;
        };
        if (mod && mod.env && typeof mod.env === 'object') {
          return mod.env;
        }
      } catch {
        // Not running on Cloudflare Workers
      }
      return null;
    })();
  }
  return cfWorkersEnvPromise;
}

function extractStringEntries(source: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!source || typeof source !== 'object') return out;
  for (const [k, v] of Object.entries(source as Record<string, unknown>)) {
    if (typeof v === 'string') {
      out[k] = v;
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      out[k] = String(v);
    }
  }
  return out;
}

export function runWithRuntimeEnv<T>(
  rawEnv: unknown,
  fn: () => Promise<T> | T,
): Promise<T> | T {
  const entries = extractStringEntries(rawEnv);
  return runtimeEnvStorage.run(entries, fn);
}

let cachedDotEnv: Record<string, string> | null = null;

function readLocalDotEnvFile(): Record<string, string> {
  if (cachedDotEnv) return cachedDotEnv;
  const out: Record<string, string> = {};
  try {
    const envPath = resolve(process.cwd(), '.env');
    if (existsSync(envPath)) {
      const content = readFileSync(envPath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eq = line.indexOf('=');
        if (eq <= 0) continue;
        const key = line.slice(0, eq).trim();
        let val = line.slice(eq + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        out[key] = val;
      }
    }
  } catch {
    // Ignore on edge/workers where fs is unavailable
  }
  cachedDotEnv = out;
  return out;
}

export function getEnvValue(key: string, fallback = ''): string {
  const fromRuntime = runtimeEnvStorage.getStore()?.[key];
  if (typeof fromRuntime === 'string' && fromRuntime.length > 0) return fromRuntime;

  if (typeof process !== 'undefined' && process.env && typeof process.env[key] === 'string') {
    const val = process.env[key];
    if (val && val.length > 0) return val;
  }

  const fromMeta = (import.meta.env as Record<string, unknown> | undefined)?.[key];
  if (typeof fromMeta === 'string' && fromMeta.length > 0) return fromMeta;

  const fromDotEnv = readLocalDotEnvFile()[key];
  if (typeof fromDotEnv === 'string' && fromDotEnv.length > 0) return fromDotEnv;

  return fallback;
}

export function getPrimaryDomain(): string {
  return getEnvValue('PRIMARY_DOMAIN', '').trim();
}
