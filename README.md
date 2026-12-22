# Discord Giveaway Bot

A small Discord bot for giveaways. Members press a button and enter their in-game name, then an admin draws a random winner. One entry per Discord user.

The bot's messages are in Thai. คู่มือภาษาไทย: [README.th.md](README.th.md)

## Commands (admin only by default)

| Command | What it does |
|---|---|
| `/setup-giveaway` | Posts the giveaway message with the register button |
| `/draw` | Draws one random winner |
| `/list-entries` | Shows everyone who registered |
| `/reset-entries` | Clears all entries for the next giveaway |

## Setup

Needs a recent LTS version of Node.js.

1. Create an application and bot in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Invite it with the `bot` and `applications.commands` scopes, and the Send Messages and Embed Links permissions.
3. Copy `.env.example` to `.env` and fill in your values. Never share or commit `.env`.
4. Run:

   ```bash
   npm install
   npm run deploy
   npm start
   ```

`npm run deploy` registers the slash commands. Run it again only when the commands change.

## Good to know

- Entries are stored in `data/registrations.json`, separately for each server. That file holds Discord user IDs and in-game names, so keep it private.
- Each server has one list of entries. Run `/reset-entries` before starting a new giveaway.
- `/draw` doesn't remove the winner, so drawing again can pick the same person.

## License

[MIT](LICENSE)
