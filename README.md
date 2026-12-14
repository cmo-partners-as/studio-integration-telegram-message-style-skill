# Telegram message style: a skill for AI agents

A skill folder that teaches an AI agent (Claude or another) to write and format Telegram messages well: HTML formatting, escaping, the 4096-character limit, text before files, links behind words, and the difference between a short operational message and an explanatory one.

It is plain text, no code to run. The small send helper is optional.

## When to use it

- Your AI agent sends Telegram notifications, bot replies or channel posts.
- Messages arrive broken (`can't parse entities`), too long, or with ugly raw links.
- You want one consistent style across many messages.

## Install

Copy this folder into the skills folder of your agent. For Claude Code that is `~/.claude/skills/telegram-message-style/` (the folder must contain `SKILL.md`). Restart the session. The agent loads the skill when a task is about writing or sending Telegram messages.

For other agents: paste the body of `SKILL.md` into the system prompt or the project instructions.

## What is inside

- `SKILL.md`: the skill itself (frontmatter with name and description, then the rules).
- `scripts/send.mjs`: a tiny Node 22 sender that escapes, splits, sends text first and files after.

## Try the helper

```bash
cp .env.example .env     # fill in the token and chat id
export $(grep -v '^#' .env | xargs)
node scripts/send.mjs "<b>Hello</b> from the helper" --file ./some-file.pdf
```

Get the token from `@BotFather` and the chat id as described in `.env.example`. The `telegram-bot` example in this collection shows the full bot setup.

## Deploy on CMO Studio

Nothing to deploy: this is a skill. If your agent runs on CMO Studio, put the folder in your repository and point the agent at it. Templates: https://studio.cmopartners.co/templates/

## For AI agents

- File to adapt: `SKILL.md`. Change the "Style rules" section if the owner wants another tone. Keep the HTML and escaping rules as they are.
- Env vars (only for the helper): `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. In CMO Studio set the token with `request_env_values`, never ask for it in chat.
- Pitfalls:
  - Escape `&`, `<`, `>` in dynamic text before adding tags.
  - Captions are limited to 1024 characters, so text goes first and files after, separately.
  - Do not put customer data into group alerts.
  - Sending on behalf of a person needs their clear approval of the final text.

## License

MIT, CMO Partners AS.

## Credit

Built by CMO Partners. **Used in:** [CMO Studio](https://studio.cmopartners.co/).
