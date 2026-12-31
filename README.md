# soLVLadder

A competitive math practice app for middle and high school. Two players near the same rating race through 3 to 5 problems, and their ratings move the way they do on chess.com.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm install
npm start
```

Open http://localhost:3000. To try a match by yourself, sign in to a second account in a private window.

Run the tests with `npm test`.

## How it works

- **Accounts** use a username and password only. New players choose a level that sets their starting rating: middle school 500, 9–10th grade 800, or competitive math 1000. There is no email, so a forgotten password cannot be reset.
- **Guests** can use solo mode. Online matches need an account.
- **Matchmaking** starts with players within 100 points and widens the longer you wait.
- **Matches** allow 3 wrong answers per problem. The match ends when someone solves everything, both players are finished, or time runs out. Most problems solved wins; if level, whoever got there first wins. If nobody solves anything it is a draw. A player who disconnects has 20 seconds to come back.
- **Ratings** use Glicko, the system chess.com uses. Beating a stronger player gains a lot and losing to a weaker one costs a lot. New accounts move faster until their rating settles. Each problem also adds or removes up to 4 points. Winning always gains at least 1 point and losing always costs at least 1. Ratings stop at 100.

## Add your own problems

Besides the built-in templates, you can import problem sets. Make a spreadsheet with these columns and save it as **CSV UTF-8** in the `data` folder, which is not uploaded to GitHub:

| Column | What goes in it |
| --- | --- |
| `id` | A short code, different for every problem in the file |
| `topic` | Pre-algebra, Algebra, Geometry, Number theory, or Counting & probability |
| `type` | Optional. Give similar problems the same type: one match never has two of a type |
| `rating` | Difficulty from 100 to 3000, on the same scale as players |
| `problem` | The wording |
| `answer` | An exact number: `12`, `0.5`, `3/4` or `2√5` |
| `solution` | Shown after the problem is over |

Then run:

```bash
npm run import-problems -- data/my-set.csv
```

If anything is wrong it lists the lines to fix and changes nothing. To update a set, edit the file and import it again under the same name; problems no longer in the file are removed. The app does not need a restart. A signed-in player will not get the same imported problem twice within 30 days.

Spreadsheet programs can turn answers like `3/4` into dates, so format the answer column as plain text.

## Code

| Path | What it does |
| --- | --- |
| `server/problems.js`, `server/identities.js` | Problem templates, choosing problems and answer checking |
| `server/numbers.js` | Number helpers for the templates |
| `server/bank.js`, `server/import.js` | Reading and importing problem sets |
| `server/solo.js` | Solo practice |
| `server/rating.js` | Rating math and its settings |
| `server/arena.js` | Matchmaking and live matches |
| `server/app.js`, `server/db.js` | Web server, accounts and SQLite storage |
| `public/` | The interface |

## Hosting

Run it as a single Node process on a host that supports WebSockets and has a persistent disk, behind HTTPS. Set `PORT` if needed and point `DATA_DIR` at the persistent disk; the database is stored there.
