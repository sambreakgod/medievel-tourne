# The Grand Tourney

From the repository root run `python3 -m http.server 3000 --bind 0.0.0.0`. Open the root page in a browser. There is no build or package installation. The cloud machine includes Chromium and Playwright for `node smoke.cjs` while the server runs.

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
