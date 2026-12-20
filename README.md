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

Tap Start Career and choose a sport. Open **My leagues** to see your five divisions. Each starts at Unlicensed. Train and upgrade equipment for a score bonus. Rest when tired, visit the village for friends and a sponsor, and win all five royal crowns before retiring at 60. Twelve weeks make a season. Your browser stores one active career and a local Hall of Fame per origin.

The prototype has no payment or ad integrations. Jersey 10 and Fredoka are bundled under the SIL Open Font License. The game includes Three.js 0.160.1 under the MIT License. See Jersey10-LICENSE.txt, Fredoka-LICENSE.txt and Three-LICENSE.txt.

## Seasons and village life

Create a peasant with a name, portrait, birthplace and a +3 talent bonus in one sport. Win at home for 10 extra gold. Older careers keep their progress and receive the default identity, Rowan of Willowford.

You have 44 seasons of 12 weeks. The calendar shows home venues and fixture deadlines. Existing careers keep their earned licences, crowns and current final qualifications. Old results stay in the history. The new league tables begin with the current season.

### Tournament District

Swipe left or right between Tournament District, Village, Rivals, Social Life, My leagues, Fame & fortune, Scrapbook and The Medieval Times. The pages wrap around. Use the arrow keys or the labelled navigation buttons on desktop. Open **Map** to jump to a page, read letters, check the calendar, handle family reminders or return to the title menu. In the village you can rest, buy energy ales or enter Dirty Alley.

Full-screen 3D scenes run from character creation through the Hall of Fame. In training and tournaments, select a sport by tapping the athlete, equipment or label. Tap a villager in Social Life to arrange an outing or select a sport in Rivals to open the rankings. Scroll through longer lists of fixtures and skills. During events the camera keeps the action in view in portrait and landscape.

The title screen, both main districts, sporting events and rooster pit cache the scenery while moving characters render separately. Sports and rooster bouts target up to 60 frames per second, with rendering resolution adjusted to the device. The game pauses scenery animation when the page is hidden. Reduced motion keeps career scenery still while preserving the movement needed to play all five sports and their trials. Browsers without WebGL use illustrated backdrops and the original canvas events with the same controls, scoring and save data.

Open **Map → My champion** to customise your hair, facial hair, house colours and family crest. You can also get there from home, the blacksmith or the stables. Preview each sport’s current equipment and choose **Save look** to keep your changes for free. Your hair gradually turns silver as the seasons pass.

The venue follows your league in each discipline. Start at Muddy Meadows, progress through Market Green and Highcourt Keep and reach the King’s Golden Lists. The match preview introduces both competitors. Strong rounds draw cheers and the winner raises a trophy after the match. The sound button also mutes music and crowd noise.

Tap a label or the scenery around it. In the village, the stone archway leads to Dirty Alley and the market opens Social Life. In the arena, tap the practice field, jousting lane or royal box to choose one of three activities.

- **Training** opens a 20-level course for each sport. Free practice covers both events in each sport.
- **Weekly Tournaments** lists the five leagues. Choose one fixture per week, with the last league fixtures due in week 11.
- **Monthly Tournaments** shows the next cup and previews each sport. Enter the Spring Cup in week 4, the Harvest Cup in week 8 and the Winter Cup in week 12. If you qualify for a season championship, it replaces the Winter Cup. A tournament uses the week, so play any league fixtures due that week early.

Choose one sport per cup. Play its main event and trial, reach the minimum in each leg and beat the target with your average plus your bonus. Both legs together cost 35 energy and 8 health on a win or 14 on a loss. Cup winners earn 80–140g by division, 10 fame and a scrapbook entry. Cups do not award league points, seals, licences or crowns.

### Training levels

Each sport has 20 levels and 60 stars. Odd levels use the sport’s town trial. Even levels test the main event. Each new attempt costs 15 energy and one week, even if you miss the target. Your raw score out of 100 earns up to three stars. Meet the first target to advance. Replays of cleared levels are free and keep your best result. Free practice never awards stars.

The three targets rise from 30, 55 and 75 points in level 1 to 77, 89 and 95 in level 20. In sparring, keep your health up and avoid missed moves across two bouts. In the fence run, clear fences and beat the other riders.

Progress improves controls in training, practice and competition. Archers get less wind drift, jousters get steadier lances, swordsmen get longer defence windows, axe throws become more forgiving and riders turn quicker and jump higher. Later drills demand faster responses, more precision or longer sequences. Skill and talent together grant up to 15 bonus points in competitions. Older saves keep their existing skill bonus and begin with an unplayed course.

Village training and riding lessons lead to the same courses. A horse’s own attributes keep their separate five ranks. Improving an attribute requires passing a riding or lance test for 10 energy and one week.

### Dirty Alley

Visit **Village → Dirty Alley**. Side games use in-game gold and take no calendar time. They never affect league standings. Leaving a bout forfeits the stake.

- **Dice gambling** offers 2g, 5g and 10g stakes. Two dice total 2–6 for Low or 8–12 for High. Both pay even money. A correct Seven bet pays five times the stake in profit. Other rolls lose the stake.
- **Cockfighting** offers free practice or a 5g entry for a 10g pot. Counter Eggbert’s move before time runs out. Dodge beats Peck, Flap beats Dodge and Peck beats Flap. Identical moves tie and score nothing. An incorrect counter or timeout gives Eggbert one point. Each point shortens the next window by 0.25 seconds, from 2.8 to 1.8 seconds. The next clash starts automatically. First to three points wins.
- **1v1 fights** cost 15 energy and 5 health. Win a single sword bout against Muddy Ned, Flint or Lady Knuckles for 5g, 15g or 40g profit respectively. Lose and the opponent keeps your stake.

### Energy ales

Open **Energy ales** in the village or at the tavern. Each career starts with one free Light Ale, including existing saves when first loaded. Buy extra alcohol-free festival ales with in-game gold. Your pack is saved between sessions.

| Ale | Price | Energy |
| --- | ---: | ---: |
| Light Ale | 5g | +15 |
| Medium Ale | 10g | +30 |
| Dark Ale | 15g | +50 |

Buying and drinking take no time. Energy caps at 100 and drinking is disabled at full energy. Rest still recovers health and joy.

### League play

Eight entrants compete in a round robin in each sport. Open **My leagues**, pick a table and select **Go to sport**. Each fixture can be played as an Open or a town trial. Both count as one match against the next rival. A win earns 3 points, a draw 1, a loss 0. Archery Opens retain their tie-break arrow. Ties in the table use wins, score difference and then entrant ID. A league title awards 30g at season end.

Each sport has seven fixtures during weeks 1–11. The first deadline is week 5, then a match is due every week through week 11. Play early to make time for rest, training or another league. A missed fixture goes down as a 0–30 loss in that sport. Each round also settles the other three matches. You keep your division even if you sit out. Check last season’s results from the league table.

Open **Watch other results** from a league table after a round. Tap any pairing to see its podium. These are the same scores that determined the points. Old seasons that predate the update keep their tables and have no recorded pairings.

Above Unlicensed, playing at least three league fixtures puts you in the relegation battle. Seventh and eighth drop one division at season end. Winning promotion back restores the progress saved for that division. Crowns and gear stay yours. A runner-up earns 15g. Seven wins add 20g, or finish unbeaten with a draw for 10g. In Royal and King’s, taking first place from a defending legend earns an extra 25g.

### Conditions, fitness and replays

The calendar shows the weather and time of day. Wind affects aim and sprinting, rain and snow affect throws and traction, and mud slows charges and races. Bad conditions shorten trial windows. The match briefing explains the effect on your sport. Practice and training keep standard conditions. Look for **Slow-motion replay** on a victory screen in a WebGL browser. It shows the last moments of the best round at 0.4× speed. Replays are temporary and carry no rewards.

Fitness is the average of health and energy. Losing below 45 fitness or 35 health causes a two-week injury and a three-point penalty. Rest for a week to recover immediately or pay a healer 12g at home to recover without advancing time.

### Promotion

Finish in the top two and meet the goals on the **Licence card**. Trial victories count as league wins and earn the current town’s seal. Wins, distinct town seals and championships accumulate in that division until promotion. The separate requirement for fresh seals resets each season. After two career wins in a sport, equip one of its two techniques on the licence card. Switch freely between fixtures.

| Division | League wins | Towns | Fresh towns per finals berth | Championship wins needed |
| --- | ---: | ---: | ---: | ---: |
| Unlicensed | 4 | 2 | — | Automatic County promotion at season end |
| County | 7 | 3 | 1 | 1 |
| Royal | 10 | 5 | 2 | 2 |
| King’s | — | — | 3 | 1 for the crown |

Week 12 allows one championship across all five sports. Play the original event followed by its trial. The raw minimum per leg is 50 at County, 65 at Royal and 75 at King’s. The rounded average plus one skill, gear and joy bonus must beat the displayed target. The two legs together cost 35 energy and 8 health on a win or 14 on a loss. Reserve enough for a loss to enter. The championship purse includes 50g extra. A week-long activity in week 12 skips the final.

Visit the training grounds for skills, the blacksmith for weapons, or the stables for riding lessons and saddles. The tavern offers friendship and sponsorship. At home you can rest, work, improve your property or retire.

## Arena controls

Choose Practice on any sport screen for unlimited attempts, including during finals week. Practice uses your equipment and reports a raw score without changing your career. Compete uses your skill, equipment and joy bonuses. The local leaderboard compares your career best with the current rival thresholds and shows your last five tournament results for each sport.

- **Archery** — Drag left and down, then release. A longer pull increases power. The dots include wind and gravity. Aim ahead of the moving target. A tied tournament goes to a single shootout arrow worth a win at 60 points or more.
- **Jousting** — Match the shield height, charge, and strike at the end of the green window. Better lances sway less.
- **Sword fighting** — Attack on Opening, block or dodge on Strike, then counter. Stamina regenerates over time. A better blade deals more damage. Win two bouts to take the duel.
- **Axe throwing** — Swipe right and up. Hold before release to check the arc and blade rotation. Heavy axes fly and turn more slowly. Upgraded axes forgive imperfect rotation.
- **Horse racing** — Jump shortly before each fence. Sprint to overtake rivals. Each clean jump earns 20 points, with up to 40 for placement. Better saddles reduce sprint costs.

### Town trials

Select **Town trial** before **Practice** or **Compete**. Practice is free. Trial entry costs 35 energy and requires 14 health. A win costs 8 health and pays 20g more than an Open.

- **Pop-up range** — Tap the red target quickly. The closer to the centre, the better.
- **Ring tilting** — Drag and hold the tip of your lance inside each approaching ring.
- **Parry drill** — Memorise the sequence of cuts, then repeat it with Left, High and Right.
- **Split the log** — Lock the axe over the gold notch and chop when the power marker crosses green.
- **Mounted slalom** — Switch lanes to pass between the gold flags and avoid hay bales.

The browser tests load each 3D event in Chromium and check that the scenery fills the screen and controls remain reachable after rotating the viewport. Touch and mouse career runs also exercise the fallback with WebGL disabled. The campaign tests cover trial controls, league scoring and progression through retirement.

## Rivals and The Medieval Times

Each career has 50 active rivals. Open **Rivals** for each sport’s standings. Select **Head to head** to revisit past opponents, including retired competitors. Select a competitor to see their specialty and your record against them. Your tournament best ranks against the rivals’ current ratings. Rankings are local to this career. Rivals train and compete each week. They retire at 40, leaving their records behind and their colours to new entrants.

Before competing, salute, boast, intimidate or stay silent. Replies take effect when a match finishes. They change rapport and the last five replies determine your reputation. Rival profiles remember the latest meeting in each sport. Issue one personal challenge per active rival per season. A rematch after a loss offers 40g instead of 20g. Challenges cost a week and can cause missed league fixtures.

At 15 fame the **Champions’ Invitational** opens once per season via **Map** or **Fame & fortune**. Pick a sport to play both legs against its champion or leading challenger. Honourable winners earn 15 extra joy, arrogant winners earn six extra fame and ruthless winners earn 30 extra gold. Your reputation on entry determines the reward. The invitational and personal challenges award no league points, seals or crowns.

Open **Times** on the grounds to read the latest issue. A star marks a new edition. The paper keeps the last 12 issues. Optional letters arrive after the first week and every two to four weeks thereafter. A decision costs no time and applies once. Letters expire after two weeks. Practice leaves the world unchanged.

Existing saves generate a roster when you continue. Previous scores remain intact. Head-to-head records start with the first match played after the update.

## Fame and fortune

Open **Fame & fortune** from the grounds to track your title, weekly accounts and sponsors. Win an Open for 5 fame, a town trial for 8 or a final for 12. A public appearance earns 3. Fame takes you from Peasant to Duke. Only the five crowns make you Grand Champion.

- **Sponsors** require two friends. Compare the Turnip Guild, Foxbridge Forge and Royal Mint. Sign for 12 weeks, collect a signing bonus and meet the win target to renew immediately. Miss the target, leave early or accept a crooked endorsement and that sponsor withdraws for six weeks. Old Turnip Guild agreements keep their lifetime terms unless ended.
- **Home** upgrades run from cottage through farmhouse, townhouse, manor and keep to castle. Buy a feather bed for recovery or hire a steward for joy. Weekly sponsor pay arrives before upkeep. A shortfall costs 8 joy and dismisses the steward. Gold never drops below zero.
- **Village → Stables → My horses** lets you buy, name and train mounts. Assign a horse to racing, jousting or both. Speed increases pace, stamina reduces sprint cost, jump increases clearance and temperament reduces lance sway. Feed boosts all four for one competition and lowers injury risk after a loss. Injuries last two weeks. Horses retire after 144 weeks. A loan horse is always available. Practice consumes neither feed nor time.

Existing careers retain their named property. Initial fame for older careers is estimated from licence tiers and crowns.

## Social life and scrapbook

Open **Social life** on the grounds or **Meet villagers** in the village. Spend a week together, attend a gathering or give one gift per person each week. A favourite outing builds friendship faster. At 40 friendship a villager counts toward your sponsor requirements. Family members react to matches. Open a competitor’s profile under **Rivals** to share a meal or trade insults.

Dating is optional and requires both characters to be at least 18, with 40 friendship and 30 trust. Reach 70 trust and affection to plan a wedding. Marriage adds 2g in weekly costs. After four weeks, you may adopt a child. Each child adds 2g a week. You can adopt up to three, at least four weeks apart. Family days restore children’s joy. Low joy affects the player too.

Your anniversary falls in your wedding week every season. Spend the week together or pay 100g to celebrate without missing a tournament. Missing it hurts trust and joy. You can make amends on your partner’s profile.

The **Scrapbook** records career and family milestones in browser storage. Open **Hall of Fame** after retirement to read it. Existing saves start with a summary of current progress and keep their friend totals. Previously retired careers retain their original summaries.

## The Living Kingdom

- **Map → Explore on foot** opens the arena or village. Drag the stick, tap a sign or use WASD and the arrow keys. Tap the nearby action or press Enter to interact. The well and herald share a weekly visitor. Look for a sparkle in each district.
- **Monthly Tournaments → Choose a sport → Knockout** offers a 16-player draw on cup weeks. Each completed round saves automatically. The final averages the main event and trial. Finishing or conceding spends one week, 35 energy and 10 health. You keep the purse for the last round won. The original two-leg cups and season finals are still available.
- **Village → Blacksmith → Royal forge** lets you craft, equip and repair gear. Competition earns ore and wears the equipped weapon and armour. Permanent upgrades still work when gear wears out. Win a knockout or season championship for a legendary pattern. Display prizes at home in the trophy room.
- **Stables → My horses** offers a weekly auction, grooming and feeding games, riding lessons and breeding. Unrelated mounts can have a foal. Loyalty improves a temperament-specific ability at 60 and stamina at 90.
- **My dynasty** lets you coach children from age six. Pass a drill to give your heir a starting skill point, up to three per sport. After retirement, choose **Continue dynasty** on the title screen or in the Hall of Fame. One heir inherits the treasury, property, family colours, trophies and gear. They start at age 16 or older with fresh licences and no crowns.
