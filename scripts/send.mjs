// Tiny Telegram sender: escape, split, text first, files after. Node 22, no dependencies.
// Usage: node scripts/send.mjs "<b>Hello</b>" [--file path ...]
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;
const LIMIT = 4000; // Telegram allows 4096; keep a margin

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Split on blank lines, then lines, then spaces. Does not repair tags: split only text without open tags across the cut. */
export function split(text, limit = LIMIT) {
  const parts = [];
  let rest = text;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf('\n\n', limit);
    if (cut < limit / 2) cut = rest.lastIndexOf('\n', limit);
    if (cut < limit / 2) cut = rest.lastIndexOf(' ', limit);
    if (cut < 1) cut = limit;
    parts.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) parts.push(rest);
  return parts;
}

const call = (method, body) =>
  fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', signal: AbortSignal.timeout(60000), ...body }).then((r) => r.json());

export async function sendText(html) {
  for (const part of split(html)) {
    let r = await call('sendMessage', {
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT, text: part, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
    });
    if (!r.ok && /parse entities/i.test(r.description || '')) {
      // Broken markup: send as plain text rather than lose the message.
      r = await call('sendMessage', {
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: CHAT, text: part.replace(/<[^>]+>/g, '') }),
      });
    }
    if (!r.ok) throw new Error(`Telegram: ${r.description}`);
  }
}

export async function sendFile(path) {
  const form = new FormData();
  form.set('chat_id', CHAT);
  form.set('document', new Blob([await readFile(path)]), basename(path)); // no caption on purpose
  const r = await call('sendDocument', { body: form });
  if (!r.ok) throw new Error(`Telegram: ${r.description}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!TOKEN || !CHAT) { console.error('Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID'); process.exit(1); }
  const args = process.argv.slice(2);
  const files = [];
  const words = [];
  for (let i = 0; i < args.length; i++) (args[i] === '--file' ? files.push(args[++i]) : words.push(args[i]));
  await sendText(words.join(' '));          // text first
  for (const f of files) await sendFile(f); // then each file, separate message
  console.log('sent');
}
