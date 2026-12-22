## Overview

An environment makes the scene a third side in the encounter. It is a stat block the GM plays each round, with rules that both sides can use and exploit. The idea is ported from Daggerheart's Environments and built on GM Core's complex-hazard math, so it drops into a normal XP budget.

## Design pillars

An environment is legally a complex hazard with a different chassis. It keeps the hazard's level, traits, XP and numbers, but replaces the routine and the single Disable check.

1. **The GM plays it.** Each turn the GM picks from a menu of actions, the way a Daggerheart GM spends a move. There is no fixed routine.
2. **It's a third side, not a lock.** No single check switches it off. PCs suppress it for a round, exploit it against enemies, or wear it down over several successes.
3. **It hits both sides.** By default an environment is neutral and affects creatures and PCs alike. An environment that favors one side says so and costs more XP.
4. **Players can read it.** Its pressure is visible: a public Peril track, a warning of its next action, and passives that can be learned by looking or with Recall Knowledge.
5. **It runs on PF2e numbers.** Every DC, save and damage value comes from the table in this doc, which is taken from GM Core's hazard tables.
6. **The bookkeeping stays light.** One Peril pool, at most one clock, and every change to the map can be marked with a token or a template.

**What an environment is not**

| Not this | Why it's different |
| --- | --- |
| Simple hazard | A simple hazard fires once and is gone. An environment acts every round. |
| Complex hazard | A complex hazard follows a fixed routine until someone disables it. An environment is played with choices and can't be switched off in one check. |
| Terrain | Difficult terrain, cover and elevation are map geometry. An environment acts, reacts and has impulses. |
| Creature | An environment has no HP and can't be killed. Single parts can have Hardness and HP if smashing them is meant to be an option. |
| GM Core's Environment chapter | That chapter covers climate and terrain rules. This doc's environments are stat blocks for a single scene. |

## Stat block format

The stat block follows the hazard format on AoN, with Daggerheart's impulses and PF2e counterplay added. Fields appear in this order.

| Field | What goes there |
| --- | --- |
| Name, Environment level, traits | Traits are sorted alphabetically: always *complex* plus the hazard type (*environmental*, *magical*, *mechanical* or *haunt*), plus damage or theme traits (*fire*, *unholy*, *water*). |
| Type and stance | Type: Event, Exploration, Social or Traversal (see the next section). Stance: neutral, or partisan with the side it favors. |
| Area | The space the environment covers, such as "the river, 60 feet wide" or "the ritual circle, 60-foot radius". |
| Impulses | Two or three things the scene "wants" (Daggerheart). They tell the GM which action to choose. |
| Creatures | Typical inhabitants and any reserves (creatures a Peril action can bring in, paid for in advance). |
| Recall Knowledge | Skills and DC (level-based) for learning one feature per success. |
| Turn | How many actions it gets per turn (1 or 2) and when it acts. Social and exploration environments list their triggers here instead. |
| Peril | Cap (usually 3) and any extra ways to gain Peril beyond the standard ones. |
| Passives | Rules that are always on in the area. |
| Actions | Stat blocks used on its turn, with an action cost. |
| Reactions | Triggered stat blocks, at most one per round. |
| Peril actions | Big moves that cost Peril and actions. |
| Counterplay | Activities PCs (and creatures) use to suppress, exploit or resolve features. |
| Budget | XP cost and a sample encounter. |

Each feature is its own small stat block. The label in the middle is *Passive*, *Environment action*, *Reaction*, *Peril action* or *Counterplay*:

```markdown
**Undertow** · Environment action · Environmental, Water

**Actions** 1 action; **Targets** 1 creature in the water

**Defense** Fortitude DC 20

The current drags the target under and downstream.

**Success** The target is moved 5 feet downstream.
```

## Types and the environment's turn

The four types are kept from Daggerheart. The type decides the mode the environment runs in.

| Type | What it is | Mode | Progress tool |
| --- | --- | --- | --- |
| Event | Something happening in the scene: a ritual, a siege, an ambush. | Encounter | A clock (ritual progress, reinforcements) |
| Exploration | A place with secrets and dangers that often hosts a fight. | Exploration, switching to encounter when combat starts | Recall Knowledge, Resolve counterplay |
| Traversal | Ground to cross: a river, a cliff, a pass. | Encounter on a grid, or a scene-scale challenge | Movement checks, or [Victory Points](https://2e.aonprd.com/Rules.aspx?ID=1189) for long crossings |
| Social | A crowd, a court, a market. | Exploration or downtime | [Influence](https://2e.aonprd.com/Rules.aspx?ID=1187&NoRedirect=1), [chases](https://2e.aonprd.com/Rules.aspx?ID=3051), Victory Points |

### In encounter mode

1. **Initiative.** The environment doesn't roll. It takes its turn at the end of each round, after every creature has acted. If the environment starts the encounter, the creatures roll initiative and it still acts last.
2. **Actions.** On its turn it uses the number of actions in its Turn entry (usually 1 below the party's level and 2 at or above it). It can't use the same action twice in one turn.
3. **Peril.** Next, it gains 1 Peril (see below).
4. **Warning.** Last, the GM announces the first action it will use next turn and where. For example: "The plates on the east side are grinding loose." Peril actions are never announced, but the Peril track is visible to the table.
5. **Reaction.** It has one reaction per round, used any time its trigger happens.

The warning is the core of the design: it gives counterplay a target and turns the environment into something to plan around. A GM can change the announced action only if a counterplay check suppressed it.

### Peril

Peril replaces Daggerheart's Fear and is local to one environment. The name avoids a clash with the Soulbow's Tension.

- **Starts** at 0, or at 1 if the PCs arrive unprepared or blunder in.
- **Gains 1** at the end of each environment turn.
- **Gains 1** the first time each round a creature in the area critically fails a check or saving throw.
- **Cap** 3, unless the stat block says otherwise.
- **Spending.** Peril actions cost 1 to 3 Peril plus their actions on the environment's turn. At most one Peril action per turn.
- **Losing Peril.** Some counterplay results remove Peril.

In a 4-round fight the environment builds about 5 Peril, which is one or two big moments and not a constant barrage.

### Outside encounter mode

Social and exploration environments don't take turns. The GM can use one of their actions when:

- a PC critically fails a check in the area;
- the group stalls (about 10 minutes of play without progress);
- once per hour of in-game time, when nothing else triggered one.

The environment doesn't track Peril here. Its Peril actions are used once per scene instead.

## Building an environment

1. **Concept and impulses.** Write one line describing the scene and two or three impulses.
2. **Type and stance.** Choose one of the four types. Choose neutral (it affects everyone) or partisan (it favors one side).
3. **Level.** Usually the party's level. Go up to party level +2 for a set-piece scene.
4. **Features.** Fill the feature budget below.
5. **Numbers.** Take every DC, save and damage value from the numbers table.
6. **Counterplay.** Write at least one Suppress and one Resolve activity (see below).
7. **Reserves.** If a Peril action brings in creatures, pick them now and pay for them from the budget.
8. **Budget.** Count the XP and write a sample encounter.
9. **Checklist.** Run the checklist under Feature design rules.

### XP budget

An environment costs XP like a [complex hazard](https://2e.aonprd.com/Rules.aspx?ID=679), which is the same as a creature of that level.

- **Partisan:** counts at its own level.
- **Neutral:** counts as one level lower, because it hurts the enemies too.
- **Reserves:** creatures that a Peril action can bring in are paid for in advance. If they never arrive, the fight was easier.
- **Social environments** don't use the encounter budget. Award XP as an accomplishment (minor 10 XP, moderate 30 XP).

| Environment level | Neutral | Partisan |
| --- | --- | --- |
| Party level –2 | 15 XP | 20 XP |
| Party level –1 | 20 XP | 30 XP |
| Party level | 30 XP | 40 XP |
| Party level +1 | 40 XP | 60 XP |
| Party level +2 | 60 XP | 80 XP |

### Feature budget

| Feature | Number | Notes |
| --- | --- | --- |
| Passives | 1–2 | At least one changes how both sides fight. |
| Actions | 2–3 | One more at party level +2. |
| Reactions | 0–1 | One per round in play. |
| Peril actions | 1–2 | Costs of 1 to 3 Peril. |
| Counterplay | 2–3 | At least one Suppress and one Resolve. |
| Clock | 0–1 | Only for events (a ritual, reinforcements). |

### Numbers

The values come from GM Core's [hazard tables](https://2e.aonprd.com/Rules.aspx?ID=2864) and the [DCs by level](https://2e.aonprd.com/Rules.aspx?ID=2629) table.

- **Counterplay DC** = level-based DC. **Resolve** checks use the hard DC (+2).
- **Action save DC** = the hazard's high save DC. **Peril save DC** = the extreme save DC.
- **Action damage** = complex hazard damage, for single-target and area actions alike.
- **Peril area damage** = 1.5 × complex damage. This is a homebrew value between complex and simple hazard damage.
- **Peril single-target damage** = simple hazard damage.
- **Attack** = complex hazard attack, for actions that make a Strike.

| Level | Counterplay DC | Action save DC | Peril save DC | Action damage | Peril area damage | Peril single-target | Attack |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 15 | 17 | 20 | 1d6+3 (6) | 2d6+2 (9) | 2d6+5 (12) | +9 |
| 2 | 16 | 18 | 22 | 1d10+4 (9) | 2d10+3 (14) | 2d10+7 (18) | +11 |
| 3 | 18 | 20 | 23 | 1d10+6 (12) | 2d10+7 (18) | 2d10+13 (24) | +12 |
| 4 | 19 | 21 | 25 | 2d8+5 (14) | 3d8+7 (21) | 4d8+10 (28) | +14 |
| 5 | 20 | 22 | 26 | 2d8+7 (16) | 3d8+10 (24) | 4d8+14 (32) | +15 |
| 6 | 22 | 24 | 27 | 2d8+9 (18) | 3d8+13 (27) | 4d8+18 (36) | +17 |
| 7 | 23 | 25 | 29 | 2d10+9 (20) | 3d10+13 (30) | 4d10+18 (40) | +18 |
| 8 | 24 | 26 | 30 | 2d10+11 (22) | 3d10+17 (34) | 4d10+22 (44) | +20 |
| 9 | 26 | 28 | 32 | 2d10+13 (24) | 3d10+20 (37) | 4d10+26 (48) | +21 |
| 10 | 27 | 29 | 33 | 2d12+13 (26) | 3d12+20 (40) | 4d12+26 (52) | +23 |
| 11 | 28 | 30 | 34 | 2d12+15 (28) | 3d12+22 (42) | 4d12+30 (56) | +24 |
| 12 | 30 | 32 | 36 | 3d10+14 (30) | 4d10+23 (45) | 6d10+27 (60) | +26 |
| 13 | 31 | 33 | 37 | 3d10+16 (32) | 4d10+26 (48) | 6d10+31 (64) | +27 |
| 14 | 32 | 34 | 39 | 3d10+18 (34) | 4d10+29 (51) | 6d10+35 (68) | +29 |
| 15 | 34 | 36 | 40 | 3d12+17 (36) | 4d12+28 (54) | 6d12+33 (72) | +30 |
| 16 | 35 | 37 | 41 | 3d12+18 (37) | 4d12+30 (56) | 6d12+35 (74) | +32 |
| 17 | 36 | 38 | 43 | 3d12+19 (38) | 4d12+31 (57) | 6d12+37 (76) | +33 |
| 18 | 38 | 40 | 44 | 3d12+20 (40) | 4d12+34 (60) | 6d12+41 (80) | +35 |
| 19 | 39 | 41 | 46 | 4d10+20 (42) | 5d10+35 (62) | 8d10+40 (84) | +36 |
| 20 | 40 | 42 | 47 | 4d10+22 (44) | 5d10+38 (65) | 8d10+44 (88) | +38 |

### Counterplay

Counterplay activities are open to everyone in the area, creatures included: cultists can tend their own ritual. Each one names two or three skills, at least one physical (Acrobatics, Athletics, Crafting, Survival) and one mental (Arcana, Nature, Occultism, Religion, Society), so every character can take part.

| Kind | Actions | DC | Effect |
| --- | --- | --- | --- |
| Suppress | 1 or 2 | Counterplay DC | One named feature can't be used until the end of the environment's next turn. On a critical success the environment also loses 1 Peril. |
| Exploit | 1 or 2 | Counterplay DC | You trigger or steer a feature on your terms, usually against an enemy. On a critical failure it hits you instead or the environment gains 1 Peril. |
| Resolve | 2 | Hard DC (+2) | Progress toward ending a feature for good. It needs 2 to 4 successes, and a critical success counts as two, like disabling a complex hazard. Each success gives a visible partial effect. |

## Feature design rules

### Both sides

A neutral environment's features target "a creature", not "a PC". If a feature can only hit the PCs or only help the enemies, the environment is partisan and pays full XP. Creatures that are at home in the scene (a swim Speed in a river, the unholy trait in a desecrated circle) may ignore one passive. That is flavor, not partisanship.

### Pressure on one role, used with caution

An environment may make life harder for one role (casters, ranged attackers, heavy armor, flyers). It has to meet all four of these conditions:

1. **Readable.** It's a passive the party can notice before or at the start of the fight, by looking or with Recall Knowledge.
2. **A way out.** A counterplay entry suppresses or resolves it, and that role can use it too.
3. **An upside or a choice.** The pressure is a temptation or a trade, not only a tax. Example: casters may feed the locus for bonus damage, at the cost of giving the environment Peril.
4. **One feature only.** At most one feature per environment pressures one role, and it also hits that role on the enemy side.

As a rule of thumb, it should change how a caster plays this fight, not whether they get to play.

### Limits

- **Riders** that trigger on hits, failed saves or damage happen at most once per round.
- **Conditions:** at most value 1 from actions and value 2 from Peril actions. Effects that take a creature out of the fight need the *incapacitation* trait.
- **Forced movement:** at most 10 feet from actions and 20 feet from Peril actions.
- **Damage** only from the numbers table, always with a damage type.
- **Map changes** must be markable with a token or a template, and at most one moving element per round. Rotating rings or sliding plates belong only in set pieces, ideally on a VTT.
- **One clock at most.** Peril is the clock for most environments. An event may add one more (ritual progress).
- **Wording:** Remaster terms only, Defense line only when the save always happens, traits sorted alphabetically.

### Checklist

- [ ] Every action and Peril action can hit both sides, or the environment is marked partisan.
- [ ] Every passive can be learned before it bites.
- [ ] At least one Suppress and one Resolve, using both physical and mental skills.
- [ ] All numbers come from the table at the environment's level.
- [ ] Riders are capped once per round.
- [ ] Any role pressure meets all four conditions.
- [ ] The warning for each action can be said in one sentence.
- [ ] Names don't clash with official entries or your other homebrew.

## Worked examples ported from Daggerheart

The five examples adapt environments from the Daggerheart SRD into PF2e rules. They take the concept and the shape of each feature, and rebuild the numbers and wording.

### Conversion key

| Daggerheart | PF2e |
| --- | --- |
| Tier 0 / 1 / 2 / 3 / 4 | Level 1 / 2–5 / 6–10 / 11–15 / 16–20 |
| Difficulty | Level-based DC (counterplay DC) |
| Reaction roll: Agility | Reflex save |
| Reaction roll: Strength | Fortitude save |
| Reaction roll: Instinct, Presence, Knowledge | Will save or Perception |
| Spend Fear | Spend Peril |
| Progress Countdown (X) | Resolve with X successes, or Victory Points |
| Consequence Countdown | The environment's clock, or a Peril cost |
| Mark a Stress | A minor cost: off-guard until the start of its next turn, frightened 1, or 5 feet of forced movement |
| Lose a Hope | No direct equivalent. Use the minor cost, or drop it. |
| Advantage / disadvantage | +2 circumstance bonus / –2 circumstance penalty |
| Restrained / Vulnerable | Immobilized / off-guard |
| Spotlight a summoned adversary | The creature rolls initiative and joins the encounter |
| Very Close / Close / Far / Very Far | 10 / 30 / 60 / 120 feet |
| Damage dice by tier | Numbers table by level |

### Raging River

**Raging River** · Environment 3 · Complex, Environmental, Water

**Type** Traversal; **Stance** Neutral; **Area** a river 60 feet wide, flowing south

**Impulses** block the crossing, sweep away the unready, split the party

**Creatures** anything on the banks; reserve: 1 crocodile (Creature 2)

**Recall Knowledge** Nature or Survival DC 18

**Turn** 1 action, at the end of each round; **Peril** cap 3; also gains 1 when a creature is swept 15 feet or more in one turn (once per round)

**Strong Current** · Passive

The water is deep and fast. Swimming in it requires Athletics checks to Swim against DC 18. A creature that ends its turn in the water without a successful Swim check that turn is moved 10 feet downstream. A creature that critically fails a Swim check is targeted by Undertow at once, at no cost. Creatures with a swim Speed ignore this passive.

**Undertow** · Environment action · Environmental, Water

**Actions** 1 action; **Targets** 1 creature in the water

**Defense** Fortitude DC 20

The current drags the target under and downstream.

**Success** The target is moved 5 feet downstream.

**Failure** The target takes 1d10+6 bludgeoning damage, is moved 15 feet downstream and is off-guard until it leaves the water.

**Critical Failure** As failure, but double damage and moved 20 feet.

**Swept Debris** · Reaction · Environmental, Water

**Trigger** A creature in the water fails a Swim check.

**Defense** basic Reflex DC 20; **Damage** 1d10+6 bludgeoning

A log tumbles past and strikes the triggering creature and one other creature within 10 feet of it.

**Patient Hunter** · Peril action · Environmental

**Cost** 2 Peril; **Actions** 1 action

The reserve crocodile surfaces within 30 feet of a creature in the water and rolls initiative.

**Read the River** · Counterplay (Suppress)

**Actions** 1 action; **Skills** Nature, Survival or Athletics DC 18

You spot the eddies. **Success** Undertow can't target you or one ally within 30 feet until the end of the environment's next turn. **Critical Success** As success, and the environment loses 1 Peril.

**Anchor Line** · Counterplay (Resolve, 2 successes)

**Actions** 2 actions; **Requirements** You hold a rope and are at the river's edge or in the water; **Skills** Athletics or Crafting DC 20

You fix a line across the river. After the first success, creatures holding the line get a +2 circumstance bonus to Swim. After the second, Strong Current no longer moves creatures holding the line. Holding the line uses one hand.

**Ride the Current** · Counterplay (Exploit)

**Actions** 1 action; **Requirements** You're in the water; **Skills** Athletics or Acrobatics DC 18

**Success** You let the river carry you up to 20 feet downstream and up to 10 feet toward either bank. This movement doesn't trigger reactions. **Critical Failure** Undertow targets you at once, at no cost.

**Budget** Neutral, 30 XP for a 3rd-level party. Moderate encounter (80 XP): the river, the reserve crocodile (30 XP) and one 1st-level creature on the far bank (20 XP).

**Warning examples** "The current is pulling hard toward the middle." "There's a dark shape near the north bank."

### Bustling Marketplace

**Bustling Marketplace** · Environment 2 · Urban

**Type** Social; **Stance** Neutral; **Area** a market square and its alleys

**Impulses** buy low and sell high, tempt with wares from far away, swallow strangers

**Creatures** merchants, guards, pickpockets

**Turn** none. The GM uses an action when a PC critically fails a check in the market, when the group stalls, or once per hour.

**Grease the Wheels** · Passive

A tip of 1 gp or more gives a +2 circumstance bonus to one check to Gather Information, Make an Impression on a merchant or haggle.

**Unexpected Find** · Environment action

A merchant has an uncommon item of level 3 or lower that a PC wants or needs, at 10% above its Price, or in trade for a favor.

**Sticky Fingers** · Environment action

**Defense** Perception DC 18

A thief goes for one PC. **Success** The PC notices and catches the thief's wrist. **Failure** The thief takes one item of light Bulk and runs. Getting it back is a [chase](https://2e.aonprd.com/Rules.aspx?ID=3051): the PCs must reach the thief before it clears 4 obstacles.

**Crowd Closes In** · Reaction

**Trigger** A PC moves away from the group.

The crowd swallows the PC. Finding the others again takes a Seek check against DC 16, or 10 minutes.

**Work the Crowd** · Counterplay (Suppress)

**Actions** 1 minute; **Skills** Diplomacy, Performance or Society DC 16

**Success** Sticky Fingers can't target the party for 1 hour. **Critical Success** As success, and you learn which merchant has the Unexpected Find.

**Budget** No encounter XP. A recovered item or a rare find is a minor accomplishment (10 XP).

### Cult Ritual

**Cult Ritual** · Environment 7 · Complex, Magical, Unholy

**Type** Event; **Stance** Partisan (the cult); **Area** a ritual circle with a 30-foot radius, inside a larger hall

**Impulses** defile the ground, open the way for something below, protect the ritual leader

**Creatures** a ritual leader and cultists; reserve: 1 demon of level 6

**Recall Knowledge** Religion or Occultism DC 23

**Turn** 2 actions, at the end of each round; **Peril** cap 3; **Clock** Ritual Progress 6

**Desecrated Ground** · Passive · Unholy

Creatures in the circle that don't have the unholy trait take a –1 status penalty to Will saves.

**Ritual Progress** · Passive · Unholy

The ritual gains 1 progress at the end of each environment turn while the ritual leader is conscious and in the circle. It also gains 1 the first time each round a creature in the circle is reduced to 0 Hit Points. At 6 progress, the reserve demon appears in the circle and rolls initiative, and the clock stops. The clock also stops for good if the leader is knocked out, killed or moved out of the circle.

**Blasphemous Might** · Environment action · Unholy

**Actions** 1 action; **Targets** 1 creature with the unholy trait in the circle

The target gets a +1 status bonus to attack rolls and damage rolls until the end of its next turn.

**Lash of the Circle** · Environment action · Unholy

**Actions** 2 actions; **Area** 10-foot burst inside the circle

**Defense** basic Fortitude DC 25; **Damage** 2d10+9 spirit

The sigils flare. The damage affects only creatures in the area that don't have the unholy trait.

**Complete the Ritual** · Reaction · Unholy

**Trigger** The ritual leader is targeted by a Strike or a spell while a creature with the unholy trait is adjacent to it.

The circle pulls the adjacent creature into the way. It becomes the target instead, if it's a valid target.

**Fervor** · Peril action · Unholy

**Cost** 1 Peril; **Actions** 1 action; **Targets** 1 creature with the unholy trait in the circle

The target is quickened until the end of its next turn. It can use the extra action only to Step, Stride or Strike.

**Dark Pulse** · Peril action · Unholy

**Cost** 2 Peril; **Actions** 2 actions; **Area** the whole circle

**Defense** basic Will DC 29; **Damage** 3d10+13 spirit

A wave of profane power rolls out from the center. The damage affects only creatures that don't have the unholy trait.

**Break the Chant** · Counterplay (Suppress)

**Actions** 2 actions; **Skills** Religion, Occultism, Performance, or Athletics (scuffing the chalk lines, from inside the circle) DC 23

**Success** Ritual Progress doesn't advance and Blasphemous Might can't be used until the end of the environment's next turn. **Critical Success** As success, and the ritual loses 1 progress.

**Consecrate** · Counterplay (Resolve, 3 successes)

**Actions** 2 actions; **Requirements** You're in the circle; **Skills** Religion or Crafting (re-carving the sigils) DC 25

Each success removes 1 Ritual Progress. After the third, Desecrated Ground ends and Dark Pulse can't be used.

**Turn the Circle** · Counterplay (Exploit)

**Actions** 1 action; **Requirements** You're in the circle; **Skills** Occultism or Arcana DC 23

**Success** The next Lash of the Circle also damages creatures with the unholy trait. **Critical Failure** The environment gains 1 Peril.

**Budget** Partisan, 40 XP for a 7th-level party. Severe encounter (120 XP): the ritual (40 XP), a 6th-level ritual leader (30 XP), a 4th-level cultist (15 XP) and the reserve demon (30 XP), 115 XP in total.

**Warning examples** "The chant is rising toward the eastern sigils." "The cultists' eyes have started to glow."

### Burning Heart of the Woods

This is the role-pressure example: casters have a real problem here, built to the four conditions in Feature design rules.

**Burning Heart of the Woods** · Environment 12 · Complex, Environmental, Fire, Magical

**Type** Exploration; **Stance** Neutral; **Area** a burning grove about 120 feet across, around a corrupted heart-tree

**Impulses** drum an uncanny rhythm, spread the corruption, burn out the unready

**Creatures** fire beasts, corrupted fey and plants

**Recall Knowledge** Nature or Arcana DC 30

**Turn** 2 actions, at the end of each round; **Peril** cap 3; also gains Peril from Indigo Surge

**Indigo Surge** · Passive · Fire, Magical

The heart-tree pulls at all magic. When a creature Casts a Spell of rank 1 or higher in the grove, it chooses one:

- **Feed the locus.** If the spell deals damage, it gets a status bonus to damage equal to its rank. The environment gains 1 Peril (at most once per round from this passive).
- **Resist the pull.** The caster takes fire damage equal to twice the spell's rank.

Cantrips and focus spells are exempt. The flames turn indigo whenever a spell is fed, so the party can work out the rule by watching an enemy cast or with Recall Knowledge.

**Grasping Vines** · Environment action · Environmental, Plant

**Actions** 2 actions; **Area** 15-foot burst within 120 feet

**Defense** Reflex DC 32

Burning vines lash out from the ground.

**Critical Success** The creature is unaffected.

**Success** The creature is off-guard until the start of its next turn.

**Failure** The creature is immobilized and off-guard until it Escapes (DC 30). An adjacent ally can also tear it free with an Athletics check against DC 30 (1 action).

**Critical Failure** As failure, and the creature takes 3d10+14 fire damage.

**Charcoal Stampede** · Environment action · Fire

**Actions** 2 actions; **Area** 60-foot line, 10 feet wide

**Defense** basic Reflex DC 32; **Damage** 3d10+14 fire

A herd of charcoal beasts thunders through the grove and crumbles to ash.

**Kindling** · Reaction · Fire

**Trigger** A creature in the grove takes fire damage from a source other than this environment.

The flames catch. The triggering creature takes 3d6 persistent fire damage.

**Choking Ash** · Peril action · Fire

**Cost** 3 Peril; **Actions** 1 action; **Area** the whole grove

**Defense** basic Fortitude DC 36; **Damage** 4d10+23 fire

The heart-tree exhales a cloud of burning ash. Only creatures that breathe are affected. A creature that covered its mouth and nose since its last turn (Interact, 1 hand) gets a +2 circumstance bonus to the save.

**Cut a Firebreak** · Counterplay (Suppress)

**Actions** 2 actions; **Skills** Athletics, Survival or Nature DC 30

Choose a 15-foot square adjacent to you and mark it. **Success** Grasping Vines and Charcoal Stampede can't include that square until the end of the environment's next turn. **Critical Success** As success, and the environment loses 1 Peril.

**Cleanse the Heart** · Counterplay (Resolve, 4 successes)

**Actions** 2 actions; **Requirements** You're within 30 feet of the heart-tree; **Skills** Nature, Religion or Arcana DC 32

Each success removes 1 Peril. After the second success, Indigo Surge ends. After the fourth, Choking Ash can't be used and the environment's Turn drops to 1 action.

**Turn the Stampede** · Counterplay (Exploit)

**Actions** 1 action; **Requirements** The warning announced Charcoal Stampede; **Skills** Nature or Intimidation DC 30

**Success** You choose the line's direction, as long as it still starts in the warned area. **Critical Failure** The line passes through your space.

**Budget** Neutral, 30 XP for a 12th-level party. Moderate encounter (80 XP): the grove (30 XP), an 11th-level creature (30 XP) and a 10th-level creature (20 XP).

**Warning examples** "The vines in the northern thicket are twitching." "The charcoal herd is pawing at the ground to the west."

### Necromancer's Ossuary

This is the high-level example and the second role-pressure case: this time it hits healers. Because the ossuary is partisan, the undead side is exempt and the environment pays full XP.

**Necromancer's Ossuary** · Environment 17 · Complex, Magical, Unholy, Void

**Type** Exploration; **Stance** Partisan (the necromancer and its undead); **Area** a crypt complex with a library, a laboratory and a central bone pillar, about 120 feet across; bone fields are marked on the map

**Impulses** confound intruders, guard buried secrets, raise the dead, drown the living in a tide of undead

**Creatures** a necromancer and undead guards; reserves: three 13th-level undead

**Recall Knowledge** Religion or Occultism DC 36

**Turn** 2 actions, at the end of each round; **Peril** cap 3; also gains Peril from No Place for the Living

**No Place for the Living** · Passive · Void

The ossuary drinks life. When a living creature here regains Hit Points from a vitality effect, the creature that created the effect chooses one:

- **Let it drink.** The healing works normally, and the environment gains 1 Peril (at most once per round from this passive).
- **Hold it back.** The creature regains only half the Hit Points.

Void healing on undead works normally. A thin grey mist rises from every wound that is healed, so the party can work out the rule after the first heal or with Recall Knowledge.

**Centuries of Knowledge** · Passive

The library and the laboratory hold the necromancer's notes. A creature that spends 10 minutes in either room in exploration mode can attempt an Arcana, Occultism or Religion check against DC 36. **Success** It learns one feature of the ossuary and gets a +2 circumstance bonus to its first Seal the Ossuary check. **Critical Success** As success, and it also learns the necromancer's lowest save.

**Skeletal Burst** · Environment action · Unholy

**Actions** 2 actions; **Area** 15-foot burst within 120 feet

**Defense** basic Reflex DC 38; **Damage** 3d12+19 piercing

The walls burst open in a storm of bone shards. The burst hits every creature in the area, undead included.

**Aura of Death** · Environment action · Void

**Actions** 1 action; **Frequency** once per encounter

Undead within 60 feet of the necromancer regain a total of 76 Hit Points, divided among them as the GM chooses.

**Grasping Bones** · Reaction · Unholy

**Trigger** A creature that isn't undead Strides or Steps into a bone field.

**Defense** Reflex DC 38

Skeletal hands burst from the bone pile. **Failure** The creature is immobilized until it Escapes (DC 36). **Critical Failure** As failure, and the creature is also off-guard while immobilized.

**They Just Keep Coming!** · Peril action · Unholy

**Cost** 2 Peril; **Actions** 1 action

One reserve undead claws its way out of the walls within 30 feet of a creature that isn't undead and rolls initiative. The ossuary can use this once for each reserve creature.

**Scatter the Bones** · Counterplay (Suppress)

**Actions** 2 actions; **Skills** Athletics or Religion DC 36

Choose a 15-foot square adjacent to you and mark it. **Success** Skeletal Burst can't include that square, and Grasping Bones doesn't trigger there, until the end of the environment's next turn. **Critical Success** As success, and the environment loses 1 Peril.

**Seal the Ossuary** · Counterplay (Resolve, 4 successes)

**Actions** 2 actions; **Requirements** You're adjacent to the central bone pillar; **Skills** Religion, Occultism or Crafting (cracking the pillar's wards) DC 38

Each success removes 1 Peril. After the second success, No Place for the Living ends. After the fourth, They Just Keep Coming! can't be used and Aura of Death ends if it hasn't been used yet.

**Shatter the Urns** · Counterplay (Exploit)

**Actions** 2 actions; **Requirements** You're adjacent to one of the three soul urns; **Skills** Athletics or Crafting DC 36

**Success** You break the urn and the life trapped inside bursts free. Each undead in a 15-foot burst centered on the urn takes 3d12+19 vitality damage (basic Fortitude DC 38). **Critical Failure** The urn holds, and the environment gains 1 Peril. Each urn breaks only once.

**Budget** Partisan, 40 XP for a 17th-level party. Severe encounter (120 XP): the ossuary (40 XP), a 17th-level necromancer (40 XP), one 13th-level undead guard at the start (10 XP) and three 13th-level undead in reserve (30 XP).

**Warning examples** "The bone pillars in the north crypt are cracking." "The walls of the east gallery are bulging."

**Daggerheart changes** Necromancer's Ossuary is a Tier 4 environment, which maps to levels 16–20. Its Hope cost for healing became the halve-or-Peril choice. Aura of Death's d4 became a once-per-encounter healing pool at the Peril single-target value (76). The zombie summons became paid-for reserves. The soul urns are new; they give martials an exploit.

## Sources

**PF2e (Archives of Nethys, GM Core)**

- [Building Hazards: statistics tables](https://2e.aonprd.com/Rules.aspx?ID=2864)
- [Designing Complex Hazards](https://2e.aonprd.com/Rules.aspx?ID=2872)
- [Building Routines](https://2e.aonprd.com/Rules.aspx?ID=2873)
- [Hazard Experience](https://2e.aonprd.com/Rules.aspx?ID=679)
- [Hazard rules: detecting, triggering, disabling](https://2e.aonprd.com/Rules.aspx?ID=2846&NoRedirect=1)
- [DCs by level](https://2e.aonprd.com/Rules.aspx?ID=2629)
- [Victory Points](https://2e.aonprd.com/Rules.aspx?ID=1189)
- [Building a Chase](https://2e.aonprd.com/Rules.aspx?ID=3051)

**Daggerheart**

This product includes materials from the Daggerheart System Reference Document 1.0 © Critical Role, LLC. All rights reserved. The [Daggerheart SRD](https://www.daggerheart.com/srd) was created by Darrington Press and is used under the [Darrington Press Community Gaming License](https://darringtonpress.com/license). The five example environments and the conversion key are modified from it: the numbers and rules text were rewritten for Pathfinder 2e. No modifications by others were used.

- [Daggerheart SRD](https://www.daggerheart.com/srd) (Darrington Press Community Gaming License). The environment concepts are adapted, with new rules text.
- [Environment statistics by tier](https://www.daggerheart.su/rule/environment-breakdown)
- [SRD environment list](https://next-daggerheart.vercel.app/reference/environments)
