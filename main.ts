// Boost X entry program, Node 22 standard library only, no network.
// The entry itself is the four quote posts on X. This program only proves
// POSTS.json is well formed and copies it to the output directory unchanged,
// so two runs always write identical bytes.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  console.error('POSTS.json must name between 1 and 4 posts');
  process.exit(1);
}
if (new Set(parsed.posts).size !== parsed.posts.length) {
  console.error('POSTS.json must not name the same post twice');
  process.exit(1);
}
for (const post of parsed.posts) {
  if (typeof post !== 'string' || !/^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
}

const handles = new Set(parsed.posts.map((post) => String(post).split('/')[3].toLowerCase()));
if (handles.size !== 1) {
  console.error('POSTS.json posts must all come from one X account');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
console.log(`POSTS.json ok, ${parsed.posts.length} post(s) copied`);
