# The Grand Tourney

[Play The Grand Tourney](https://sambreakgod.github.io/medievel-tourne/) in a modern desktop or mobile browser. Use a mouse or touchscreen. Progress stays in that browser on that site.

## GitHub Pages

Set **Settings → Pages → Source** to **GitHub Actions**. The GitHub Pages workflow checks pull requests to `main`. Each push to `main`, including a merged PR, publishes the tested export. To redeploy manually, run **Actions → GitHub Pages → Run workflow** on `main`.

The site is static. For development, run `python3 -m http.server 3000 --bind 127.0.0.1` from the repository root and open the root page. No dependency installation is needed to play.

To reproduce the Pages checks with Node 24, Python 3 and Chromium, run the following commands.

```sh
npm ci --ignore-scripts
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

In another terminal, run `GAME_URL=http://127.0.0.1:4173/medievel-tourne/ npm test`. Set `CHROME_BIN` if Chromium or Chrome is installed outside `/usr/bin/chromium`. The build copies the browser files and font licence to `dist/medievel-tourne/`. GitHub Pages supplies the project prefix, so the workflow uploads that folder’s contents.

## Career

Tap Start Career and choose a sport. Beat a rival over three rounds to unlock the next licence. Train and upgrade equipment for a score bonus. Rest when tired, visit the village for friends and a sponsor, and win all five royal crowns before retiring at 40. Twelve weeks make a season. Your browser stores one active career and a local Hall of Fame per origin.

The prototype has no payment or ad integrations. Jersey 10 is bundled under the SIL Open Font License in Jersey10-LICENSE.txt.

## Seasons and village life

Create a peasant with a name, portrait, birthplace and one starting skill point. Win at home for 10 extra gold. Older careers keep their progress and receive the default identity, Rowan of Willowford.

Open the calendar from the event banner. Weeks 1–11 rotate between regional Opens. Win in a sport to qualify for its week 12 championship. You can enter one final per year. Winning it pays 50 extra gold and awards a crown if you already hold that sport’s King’s licence. A lower-tier win advances your licence. Qualification resets every season. Any week-long activity in week 12 skips the final.

Visit the training grounds for skills, the blacksmith for weapons, or the stables for riding lessons and saddles. The tavern offers friendship and sponsorship. At home you can rest, work, improve your property or retire.

## Arena controls

Choose Practice on any sport screen for unlimited attempts, including during finals week. Practice uses your equipment and reports a raw score without changing your career. Compete uses your skill, equipment and joy bonuses. The local leaderboard compares your career best with the current rival thresholds and shows your last five tournament results for each sport.

- **Archery** — Drag left and down, then release. A longer pull increases power. The dots include wind and gravity. Aim ahead of the moving target. A tied tournament goes to a single shootout arrow worth a win at 60 points or more.
- **Jousting** — Match the shield height, charge, and strike at the end of the green window. Better lances sway less.
- **Sword fighting** — Attack on Opening, block or dodge on Strike, then counter. Stamina regenerates over time. A better blade deals more damage. Win two bouts to take the duel.
- **Axe throwing** — Swipe right and up. Hold before release to check the arc and blade rotation. Heavy axes fly and turn more slowly. Upgraded axes forgive imperfect rotation.
- **Horse racing** — Jump shortly before each fence. Sprint to overtake rivals. Each clean jump earns 20 points, with up to 40 for placement. Better saddles reduce sprint costs.

The mobile smoke test uses Playwright touch events and a controlled browser clock for timed inputs.

## Rivals and The Medieval Times

Each career has 50 active rivals. Open **Rivals** for each sport’s standings or select a competitor to see their specialty and your head-to-head record. Your tournament best ranks against the rivals’ current ratings. Rankings are local to this career. Rivals train and compete each week. They retire at 40, leaving their records behind and their colours to new entrants.

Open **Times** on the grounds to read the latest issue. A star marks a new edition. The paper keeps the last 12 issues. Optional letters arrive after the first week and every two to four weeks thereafter. A decision costs no time and applies once. Letters expire after two weeks. Practice leaves the world unchanged.

Existing saves generate a roster when you continue. Previous scores remain intact. Head-to-head records start with the first match played after the update.

## Fame and fortune

Open **Fame & fortune** from the grounds to track your title, weekly accounts and sponsors. Win an Open for 5 fame or a final for 12. A public appearance earns 3. Fame takes you from Peasant to Duke. Only the five crowns make you Grand Champion.

- **Sponsors** require two friends. Compare the Turnip Guild, Foxbridge Forge and Royal Mint. Sign for 12 weeks, collect a signing bonus and meet the win target to renew immediately. Miss the target, leave early or accept a crooked endorsement and that sponsor withdraws for six weeks. Old Turnip Guild agreements keep their lifetime terms unless ended.
- **Home** upgrades run from cottage through farmhouse, townhouse, manor and keep to castle. Buy a feather bed for recovery or hire a steward for joy. Weekly sponsor pay arrives before upkeep. A shortfall costs 8 joy and dismisses the steward. Gold never drops below zero.
- **Village → Stables → My horses** lets you buy, name and train mounts. Assign a horse to racing, jousting or both. Speed increases pace, stamina reduces sprint cost, jump increases clearance and temperament reduces lance sway. Feed boosts all four for one competition and lowers injury risk after a loss. Injuries last two weeks. Horses retire after 144 weeks. A loan horse is always available. Practice consumes neither feed nor time.

Existing careers retain their named property. Initial fame for older careers is estimated from licence tiers and crowns.

## Social life and scrapbook

Open **Social life** on the grounds or **Meet villagers** in the village. Spend a week together, attend a gathering or give one gift per person each week. A favourite outing builds friendship faster. At 40 friendship a villager counts toward your sponsor requirements. Family members react to matches. Open a competitor’s profile under **Rivals** to share a meal or trade insults.

Dating is optional and requires both characters to be at least 18, with 40 friendship and 30 trust. Reach 70 trust and affection to plan a wedding. Marriage adds 2g in weekly costs. After four weeks, you may adopt a child. Each child adds 2g a week. You can adopt up to three, at least four weeks apart. Family days restore children’s joy. Low joy affects the player too.

Your anniversary falls in your wedding week every season. Spend the week together or pay 100g to celebrate without missing a tournament. Missing it hurts trust and joy. You can make amends on your partner’s profile.

The **Scrapbook** records career and family milestones in browser storage. Open **Hall of Fame** after retirement to read it. Existing saves start with a summary of current progress and keep their friend totals. Previously retired careers retain their original summaries.
