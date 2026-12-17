# CFP Pitch Competition

Everyone scans a QR code, gets a playoff team, and argues for it. The room votes on each matchup and the winners advance through the real 12-team bracket.

## Pages

| URL | Who uses it | What it does |
| --- | --- | --- |
| `/screen` | Projector | Join QR + player names in the lobby, then the bracket, live matchup, pitch timer, vote count, results, champion |
| `/play` | Everyone's phone | Join, see your team, stats and talking points, matchup comparison, vote, bracket, all 12 teams (searchable) |
| `/host` | You (laptop or phone) | PIN protected controls: start, advance each stage, pick winners, settings, ESPN QR link, undo, reset |

## Deploy on Vercel (about 5 minutes)

1. Push this folder to a GitHub repo, then import it in Vercel (framework: Next.js, no settings to change). Or run `npx vercel` from this folder.
2. In the Vercel project: **Storage > Create Database > Upstash Redis** (free plan is fine) and connect it to the project. Vercel adds the Redis environment variables for you.
3. In **Settings > Environment Variables**, add `HOST_PIN` with a PIN only you know.
4. Redeploy so the variables take effect.
5. In **Settings > Deployment Protection**, make sure the production URL is public (otherwise phones hit a Vercel login wall).

Without the Redis variables the app falls back to in-memory state. That works for local testing but not on Vercel, because serverless instances do not share memory.

## Running the event

1. Open `/screen` on the projector. The lobby shows the join QR. Open `/host`, enter your PIN, and paste your ESPN bracket group invite link into Settings. It appears as a second QR on the lobby screen.
2. People scan and enter their name. Teams are handed out round-robin from a shuffled order, so 28 people means every team gets 2 or 3 reps. Late joiners are fine.
3. Tap **Start tournament**, then **Pitch it** on a matchup. For each game the host taps through: Start Team A pitch, Start Team B pitch, Open voting, Close voting and reveal, then pick the winner (the vote leader is highlighted; ties are your call).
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
