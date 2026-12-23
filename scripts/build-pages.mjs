import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, cpSync } from 'node:fs';
const base = process.env.VITE_BASE_PATH || '/reserveTrip/';
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('Base must begin/end with /');
const env = {
  ...process.env,
  VITE_BASE_PATH: base,
  VITE_ADMIN_BASE_PATH: `${base}admin/`,
  VITE_CUSTOMER_BASE_PATH: base,
  VITE_ROUTER_MODE: 'hash',
  VITE_DATA_SOURCE: 'mock',
};
execFileSync('npm', ['run', 'build'], { stdio: 'inherit', env });
rmSync('site', { recursive: true, force: true });
mkdirSync('site', { recursive: true });
cpSync('apps/customer/dist', 'site', { recursive: true });
cpSync('apps/admin/dist', 'site/admin', { recursive: true });
