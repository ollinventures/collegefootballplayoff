# CFP Pitch Competition

Everyone scans a QR code, gets a playoff team, and argues for it. The room votes on each matchup and the winners advance through the real 12-team bracket.

## How it works (Kahoot style)

| URL | Who uses it | What it does |
| --- | --- | --- |
| `/screen` | The TV | Shows a 4-digit game code and a QR code, then the bracket, live matchup, pitch timer, vote count, results and champion. Host controls live here too. |
| `/play` | Everyone's phone | Enter the game code and a name, get a team. Stats, matchup comparison, voting, bracket, all 12 teams. Scanning the QR fills in the code automatically. |
| `/host` | Optional second device | Full settings: ESPN link, pitch time, move or remove players, reset. |

**Host controls on the TV:** open `/screen` on the TV's computer. Click the small lock in the bottom left (or press `h`), enter your PIN once, and the control bar appears. After that, the **space bar** triggers the main button (start, next stage, close voting, the leading team advances), so you can run the whole game from a keyboard or clicker. Press `h` to hide or show the bar.

## Deploy on Vercel (about 5 minutes)

1. Push this folder to a GitHub repo, then import it in Vercel (framework: Next.js, no settings to change). Or run `npx vercel` from this folder.
2. In the Vercel project: **Storage > Create Database > Upstash Redis** (free plan is fine) and connect it to the project. Vercel adds the Redis environment variables for you.
3. In **Settings > Environment Variables**, add `HOST_PIN` with a PIN only you know.
4. Redeploy so the variables take effect.
5. In **Settings > Deployment Protection**, make sure the production URL is public (otherwise phones hit a Vercel login wall).

Without the Redis variables the app falls back to in-memory state. That works for local testing but not on Vercel, because serverless instances do not share memory.

## Running the event

1. Open `/host` once on any device, enter your PIN, and paste your ESPN bracket group invite link into Settings. Then open `/screen` on the TV. The lobby shows the game code, the join QR, and the ESPN QR.
2. People scan (or go to the site's `/play` page and type the code) and enter their name. A full reset creates a new game code; resetting the bracket but keeping players keeps the same code. Teams are handed out round-robin from a shuffled order, so 28 people means every team gets 2 or 3 reps. Late joiners are fine.
3. Press space (or click) to **Start tournament**, then the next matchup. For each game you step through: first pitch, second pitch, open voting, close voting and reveal, then the winner (the vote leader is the main button; ties are your call).
4. Pitchers are drawn at random from each team's players, favoring whoever has pitched least. **Redraw pitchers** before the pitch starts if someone is missing.
5. All 11 games run live. If you ever run short on time, **Coin flip** on a game resolves it instantly.
6. **Show bracket** or **Show join QR** on the host page forces the projector to that view. **Undo last result** steps back one game.

Pitch time defaults to 90 seconds and is adjustable in Settings. Everyone can vote, including players on the two teams.

## Editing team data

All stats, coaches, QBs, pitch notes, and colors live in `lib/teams.ts`. They were compiled from news coverage as of Dec 16, 2026, so spot check anything you plan to say out loud.

## Local development

```
npm install
npm run dev
```

Open http://localhost:3000. With no `HOST_PIN` set, the host page has no PIN.
