---
name: telegram-message-style
description: Write and format Telegram messages that read well and do not break. Use whenever an AI agent writes, formats, splits or sends a Telegram message, notification, bot reply or channel post - HTML parse_mode (b, i, u, s, a, code, pre, blockquote, tg-spoiler), escaping & < >, the 4096-character limit, text before files, link text instead of raw URLs, short operational messages versus explanatory ones.
metadata:
  version: "1.0.0"
---

# Telegram message style

Telegram messages are read on a phone, between other things. Write so the point is in the first line, the formatting cannot break, and nothing is longer than it needs to be.

## 1. Use HTML parse_mode

Send with `parse_mode: "HTML"`. It is easier to get right than Markdown, which breaks on `_`, `*`, `.` and `-` in ordinary text.

Supported tags:

| You want | Write |
|---|---|
| bold | `<b>text</b>` |
| italic | `<i>text</i>` |
| underline | `<u>text</u>` |
| strikethrough | `<s>text</s>` |
| link with words | `<a href="https://example.com/page">the report</a>` |
| inline code | `<code>npm run start</code>` |
| code block | `<pre>line 1\nline 2</pre>` (add `<pre><code class="language-js">...</code></pre>` for a language) |
| quote | `<blockquote>text</blockquote>` (long quote: `<blockquote expandable>`) |
| hidden until tapped | `<tg-spoiler>text</tg-spoiler>` |

There are no headings, lists or tables. Use a bold first line as a heading, and lines starting with a hyphen or a number for lists. Tags must be closed and properly nested. Other tags are refused.

## 2. Escape three characters

In any text you did not write yourself (names, form answers, error messages, user input), replace:

- `&` with `&amp;`
- `<` with `&lt;`
- `>` with `&gt;`

Do it before adding your own tags. Inside `<a href="...">` also escape `"` as `&quot;` in the URL. If Telegram answers `can't parse entities`, an unescaped character or an unclosed tag is the reason. Retry once as plain text (no parse_mode) rather than losing the message.

## 3. Length: 4096 characters

One message holds at most 4096 characters (after the tags are parsed). A caption on a photo or file holds at most 1024.

Splitting a long text:
1. Split on blank lines, then on single line breaks, then on spaces. Never in the middle of a word.
2. Keep each part under about 4000 characters to leave a margin.
3. Close every tag at the end of a part and reopen it at the start of the next one, or split only between blocks that do not contain open tags.
4. Send the parts in order, one after another. If there are many parts, ask whether a short summary and a link would serve better.

## 4. Text first, then files

Send the text as the first message. Send the files as a separate message after it, without a caption. A caption crowds the file, is limited to 1024 characters and can be cut. Several files: send them one after another, or as one album.

## 5. Links

- Put the link behind words: `<a href="https://example.com/offer">the offer</a>`, not a bare long URL.
- The words say what the person gets ("the signed contract", "March report"), never "click here" or "link".
- If a bare URL is needed (to copy), put it alone on its own line.
- Turn off link previews when the link is only a reference: `link_preview_options: {"is_disabled": true}`. Keep the preview when the page itself is the message.

## 6. Two kinds of messages

**Short operational message** (alerts, confirmations, status, a form arrived):
- One to three short lines. About five words in the first line.
- What happened, then what is already done, then what is needed from the person, if anything.
- No greeting, no sign-off, no full stop at the end of a one-line message.
- Prefix with one word when it is urgent: `<b>Urgent:</b> payment failed on the shop`.
- No customer data in group alerts. Say what happened, not who.

**Explanatory message** (helping a person understand something):
- Short paragraphs, a blank line between them. The answer comes first, the reasons after.
- Warm and plain. Steps as a numbered list, one action per line, and say how success looks.
- End with the next step or an offer, not with a summary of what you just wrote.

Decide the kind before writing. If you are not sure, write the short one and offer more.

## 7. Style rules

- Use a hyphen `-` or a comma, never the long dashes (the em dash and the en dash).
- Do not soften ("nothing serious", "just a small question") and do not invent facts, dates or promises. Only write what the source says.
- Emoji: none by default. At most one, only when the person uses them too.
- Write in the language the other person writes in.
- Do not paste secrets (tokens, keys, passwords) into a message, ever.
- Do not send to a chat that the person has not started or approved.
- Messages written on behalf of a person: show the final text and the recipient first, and send only after a clear "send".

## 8. Send helper

`scripts/send.mjs` is a tiny Node 22 helper: it escapes, splits, sends the text, then sends files as a separate message.

```bash
export TELEGRAM_BOT_TOKEN=...   # from @BotFather, never commit it
export TELEGRAM_CHAT_ID=...     # see the telegram-bot example for how to find it
node scripts/send.mjs "<b>Deploy done</b>
The site is live. <a href=\"https://example.com\">Open it</a>" --file report.pdf
```

Pass text that already contains your tags. Use `esc()` from the helper on anything dynamic when you import it.

## Checklist before sending

1. Is the point in the first line?
2. Is dynamic text escaped?
3. Are all tags closed?
4. Under 4096 characters, or split?
5. Links behind words, files in their own message after the text?
6. No long dashes, no secrets, no invented facts?
