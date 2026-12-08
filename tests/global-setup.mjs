// Signs in to Ghost once per run, before any worker starts. Workers inherit
// the session through GHOST_SESSION_COOKIE (see helpers/ghost-admin.mjs).
import { signIn } from './helpers/ghost-admin.mjs';

export default async function globalSetup() {
  process.env.GHOST_SESSION_COOKIE = await signIn();
}
