## Overview

The Shaman is a Wisdom-based primal class with no spell slots. It plants elemental totems that work on their own each turn. Its power comes from the mix of totems on the field, not from any single number.

## Concept and design pillars

*Motto: "Ask the earth, and the earth answers."*

A shaman doesn't command the elements. It asks them, and the spirits answer through carved totems planted in the ground. Each totem is a small, fragile spirit-anchor that does one thing every round: shield, slow, burn, heal. One totem is modest. Four totems working together win the fight.

**Pillars**

1. **Totems are the class.** Every turn starts with a question: which totems stand, which ones to add, swap or cash in. Shock, the class's attack, only works with elements you have planted.
2. **Versatility over peak numbers.** Each totem is weaker than a spell of its level. The power is in combining them and in effects that keep running without costing actions.
3. **Limited, never spammed.** Three limits stack: a daily bundle of carved totems, an active totem limit, and one totem per element. A totem that is destroyed stays lost until your next daily preparations.
4. **Totems are on the board.** They have AC, Hardness and HP. Enemies can spend actions to break them, which is a fair trade because those actions don't hit your allies.
5. **Four elements, equal weight.** Earth, fire, water and air each have a buffing, a hindering and a damaging or protecting totem at 1st level.

**What it is not**

- Not a Kineticist: you don't channel the element through your body. You plant it and walk away.
- Not an Animist: no spell slots and no spirit companions that grant spells. The spirits live in objects on the map.
- Not a Druid: no spell list and no shapechanging. The class depends on map positions, not on preparing a list of spells.

## Class chassis

**Key attribute** Wisdom. **Hit Points** 8 + Constitution modifier per level.

**Initial proficiencies**

- **Perception** trained
- **Saving throws** Fortitude expert, Reflex trained, Will expert
- **Skills** Nature, plus your rite's skill, plus 3 + your Intelligence modifier
- **Attacks** simple weapons and unarmed attacks trained
- **Defenses** light armor, medium armor and unarmored defense trained
- **Class DC** shaman class DC trained. Shock and totems use your class DC; attack rolls use your shaman attack modifier (your level + your proficiency bonus in shaman class DC + your Wisdom modifier), like a Kineticist's impulse attack.

**Totem might** sets most totem numbers: 1 at 1st level, 2 at 5th, 3 at 9th, 4 at 13th, 5 at 17th. It is written *T* in stat blocks.

| Level | Class features |
| --- | --- |
| 1 | Ancestry and background, attribute boosts, initial proficiencies, totem bundle (4), totem limit (2), base totems, Plant / Recall / Invoke Totem, Shock, rite, shaman feat |
| 2 | Shaman feat, skill feat |
| 3 | General feat, skill increase, totemic projection, Reflex expertise |
| 4 | Shaman feat, skill feat |
| 5 | Ancestry feat, attribute boosts, skill increase, totem might 2 (bundle 6, limit 3) |
| 6 | Shaman feat, skill feat |
| 7 | General feat, skill increase, elemental channel, spirit resolve (Will master), totemic expertise (class DC expert), rite feature |
| 8 | Shaman feat, skill feat |
| 9 | Ancestry feat, skill increase, totem might 3 (bundle 8, limit 4), Perception expertise, rite feature |
| 10 | Attribute boosts, shaman feat, skill feat |
| 11 | General feat, skill increase, earthen body (Fortitude master), weapon expertise, rite feature |
| 12 | Shaman feat, skill feat |
| 13 | Ancestry feat, skill increase, totem might 4 (bundle 10), armor expertise (light, medium, unarmored), weapon specialization |
| 14 | Shaman feat, skill feat |
| 15 | Attribute boosts, general feat, skill increase, greater spirit resolve (Will legendary; a critical failure on a Will save becomes a failure), totemic mastery (class DC master), rite feature |
| 16 | Shaman feat, skill feat |
| 17 | Ancestry feat, skill increase, totem might 5 (bundle 12) |
| 18 | Shaman feat, skill feat |
| 19 | General feat, skill increase, totemic legend (class DC legendary), armor mastery, rite apex |
| 20 | Attribute boosts, shaman feat, skill feat |

The proficiency steps follow the Kineticist's levels, with Will and Reflex swapped. **Totemic projection (3rd):** you gain the Project Totem action (see the totem engine).

**Elemental channel (7th):** the element flows through whatever you hold. Shock no longer needs a free hand, so you can Shock with a weapon and a shield in your hands.

### Class features at higher levels

Every class feature from the table above, in level order. Totem might, bundle and totem limit are covered in the totem engine.

- **Reflex expertise (3rd).** Your proficiency rank for Reflex saves increases to expert.
- **Totemic projection (3rd).** You gain the Project Totem action.
- **Elemental channel (7th).** Shock no longer needs a free hand.
- **Spirit resolve (7th).** Your proficiency rank for Will saves increases to master. When you roll a success on a Will save, you get a critical success instead.
- **Totemic expertise (7th).** Your proficiency rank for your shaman class DC increases to expert, and so does your shaman attack modifier.
- **Perception expertise (9th).** Your proficiency rank for Perception increases to expert.
- **Earthen body (11th).** Your proficiency rank for Fortitude saves increases to master. When you roll a success on a Fortitude save, you get a critical success instead.
- **Weapon expertise (11th).** Your proficiency ranks for simple weapons and unarmed attacks increase to expert.
- **Armor expertise (13th).** Your proficiency ranks for light armor, medium armor and unarmored defense increase to expert.
- **Weapon specialization (13th).** You deal 2 extra damage with weapons and unarmed attacks in which you are expert, 3 if you are master and 4 if you are legendary.
- **Greater spirit resolve (15th).** Your proficiency rank for Will saves increases to legendary. When you roll a critical failure on a Will save, you get a failure instead.
- **Totemic mastery (15th).** Your shaman class DC and shaman attack modifier increase to master.
- **Totemic legend (19th).** Your shaman class DC and shaman attack modifier increase to legendary.
- **Armor mastery (19th).** Your proficiency ranks for light armor, medium armor and unarmored defense increase to master.

## The totem engine

Three limits keep totems from being spammed:

- **Bundle:** a daily supply of carved totems, each carved for one element. A destroyed or Invoked totem is spent until your next daily preparations.
- **Totem limit:** how many totems you can have planted at once: 2 at 1st level, 3 at 5th, 4 at 9th.
- **One per element:** at most one planted totem of each element. Planting a new one replaces the old one, as in WoW.

A totem that leaves the field intact (recalled, replaced, expired, or still standing when the encounter ends) goes back into your bundle unspent. So enemies pay for your totems with actions, and you pay for each totem they break with tomorrow's supply.

### Totem bundle (1st)

During your daily preparations you carve and awaken a number of totems equal to your bundle size: 4 at 1st level, 6 at 5th, 8 at 9th, 10 at 13th, 12 at 17th. Choose an element for each: earth, fire, water or air. A carved totem is only a vessel for its element. You decide which totem of that element it becomes when you plant it, so the bundle fixes how many totems of each element you have, not which ones. Only you can use your carved totems.

### Base totems (1st)

You know all 12 base totems (see Base totems). Shaman feats teach more.

### Totem trait

An ability with the totem trait creates or affects a totem: a Tiny magical object, rooted to the ground, that anchors an elemental spirit. Its rules:

- **Statistics.** AC equal to your class DC – 4; Hardness 2 × *T*; HP 3 × your level + 5; no Broken Threshold. Object immunities (among them bleed, death effects, disease, healing, mental, nonlethal attacks, poison, spirit, vitality and void), plus immunity to critical hits and precision damage. A totem can't be healed or repaired; recall it and plant it again for full HP.
- **Saves and areas.** A totem attempts Fortitude and Reflex saves with your modifiers and is immune to mental effects; against any other effect that calls for a Will save it automatically fails (never critically). Area effects hit totems like any creature in the area. An effect leaves a totem out only if it lets its creator exclude creatures or allies, such as a spell with selective targets.
- **Space.** A totem doesn't block movement, and creatures can share its square.
- **Duration.** A totem lasts 1 minute, until it is destroyed, Recalled or Invoked, or until you are more than 120 feet away from it.
- **Pulse.** At the start of your turn, each of your totems with a **Pulse** entry pulses, in the order you choose. Totems don't pulse while you are unconscious.
- **Aura.** An **Aura** entry is a constant effect in the listed emanation around the totem.
- **Areas.** All totem areas are measured from the totem, not from you.

**Plant Totem** · Class action · Manipulate, Shaman, Totem

**Requirements** You have an unspent carved totem in your bundle; **Actions** 1 action; **Range** 30 feet

You set a carved totem into the ground in an unoccupied square within range, on solid ground or a water surface. Choose a totem you know of the carved totem's element; the carved totem becomes that totem. If you already have a planted totem of that element, it returns to your bundle. If you would exceed your totem limit, choose one of your planted totems to return to your bundle.

**Recall Totem** · Class action · Concentrate, Shaman, Totem

**Actions** 1 action; **Range** 120 feet

One of your planted totems sinks into the earth and returns to your bundle unspent. When an encounter ends, all your planted totems return this way automatically.

**Invoke Totem** · Class action · Concentrate, Shaman, Totem

**Frequency** once per round; **Actions** 1 action; **Range** 120 feet

One of your planted totems releases its spirit all at once and produces its **Invocation** effect. The totem then crumbles and is spent until your next daily preparations. An Invocation isn't a spell; it uses your class DC.

**Project Totem** · Class action · Concentrate, Shaman, Totem

**Actions** 1 action; **Range** 120 feet

*Gained at 3rd level (totemic projection).* One of your planted totems slides across the ground up to 30 feet to an unoccupied square. This movement doesn't trigger reactions.

### A typical first-level turn

Turn 1: Plant a Searing Totem (1 action), then Flame Shock (2 actions). Turn 2: Plant a Stoneskin Totem (1 action); Searing pulses on its own at the start of the turn. Then Shock or Stride. Turn 3: the fighter is in trouble, so you Invoke Stoneskin for temporary HP and Shock. You go into the next fight with one carved totem fewer.

### Totem might and progression

**Totem might (*T*)** is a number from 1 to 5 that grows with your level: 1 at 1st level, 2 at 5th, 3 at 9th, 4 at 13th, 5 at 17th. Wherever a totem writes *T*, put in your might. "*T*d6" means a number of d6s equal to your might, so 3d6 at 9th level, and "2*T*d4" means twice that many d4s, so 6d4 at 9th.

**Totems by level.** The AC column assumes Wisdom +4 at 1st level, +5 at 10th and +6 at 20th. A great totem has triple the HP and Hardness 3 × *T*.

| Level | *T* | Bundle | Limit | Totem AC | Hardness | Totem HP | Shock |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 4 | 2 | 13 | 2 | 8 | 2d4 |
| 2 | 1 | 4 | 2 | 14 | 2 | 11 | 2d4 |
| 3 | 1 | 4 | 2 | 15 | 2 | 14 | 3d4 |
| 4 | 1 | 4 | 2 | 16 | 2 | 17 | 3d4 |
| 5 | 2 | 6 | 3 | 17 | 4 | 20 | 4d4 |
| 6 | 2 | 6 | 3 | 18 | 4 | 23 | 4d4 |
| 7 | 2 | 6 | 3 | 21 | 4 | 26 | 5d4 |
| 8 | 2 | 6 | 3 | 22 | 4 | 29 | 5d4 |
| 9 | 3 | 8 | 4 | 23 | 6 | 32 | 6d4 |
| 10 | 3 | 8 | 4 | 25 | 6 | 35 | 6d4 |
| 11 | 3 | 8 | 4 | 26 | 6 | 38 | 7d4 |
| 12 | 3 | 8 | 4 | 27 | 6 | 41 | 7d4 |
| 13 | 4 | 10 | 4 | 28 | 8 | 44 | 8d4 |
| 14 | 4 | 10 | 4 | 29 | 8 | 47 | 8d4 |
| 15 | 4 | 10 | 4 | 32 | 8 | 50 | 9d4 |
| 16 | 4 | 10 | 4 | 33 | 8 | 53 | 9d4 |
| 17 | 5 | 12 | 4 | 34 | 10 | 56 | 10d4 |
| 18 | 5 | 12 | 4 | 35 | 10 | 59 | 10d4 |
| 19 | 5 | 12 | 4 | 38 | 10 | 62 | 11d4 |
| 20 | 5 | 12 | 4 | 40 | 10 | 65 | 11d4 |

**Totem dice by might.** Pulses happen every round; Invocations happen once and spend the totem. A great totem rolls each die one size larger.

| *T* | Levels | *T*d4: Magma pulse, Healing Stream pulse, Grounding invocation (once, plus once per charge) | *T*d6: Searing pulse, Stoneclaw and Flametongue invocations | *T*d8: Healing Tide | 2*T*d4: Magma and Undertow invocations, Capacitor discharge | 2*T*d6: Fire Nova |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1–4 | 1d4 | 1d6 | 1d8 | 2d4 | 2d6 |
| 2 | 5–8 | 2d4 | 2d6 | 2d8 | 4d4 | 4d6 |
| 3 | 9–12 | 3d4 | 3d6 | 3d8 | 6d4 | 6d6 |
| 4 | 13–16 | 4d4 | 4d6 | 4d8 | 8d4 | 8d6 |
| 5 | 17–20 | 5d4 | 5d6 | 5d8 | 10d4 | 10d6 |

**Fixed totem numbers by might.** A great totem adds 1 to each of these.

| *T* | Stoneskin resistance | Flametongue extra fire | Stoneclaw penalty | Swiftwind Speed | Cleansing save bonus | Flame Shock persistent, fusion damage |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | –1 | +5 feet | +1 | 1 |
| 2 | 1 | 1 | –1 | +5 feet | +1 | 2 |
| 3 | 2 | 2 | –2 | +10 feet | +2 | 3 |
| 4 | 2 | 2 | –2 | +10 feet | +2 | 4 |
| 5 | 3 | 3 | –2 | +10 feet | +2 | 5 |

## Shock

Shock is the at-will action that fills the turns between totems. It deals cantrip-level damage, and you can only use the elements you currently have planted. It isn't a spell, but its damage follows the [ignition](https://2e.aonprd.com/Spells.aspx?ID=1565) curve: 2d4, plus 1d4 at 3rd level and every 2 levels after that.

**Shock** · Class action · Shaman

**Requirements** You have a free hand and a planted totem of the element you choose; **Actions** 2 actions; **Range** 30 feet; **Targets** 1 creature

Choose the element of one of your planted totems. Shock gains that element's trait and works as listed below. The damage is 2d4, plus 1d4 at 3rd level and every 2 levels after that. An attack-roll Shock has the attack trait and uses your shaman attack modifier; it counts toward your multiple attack penalty.

- **Earth Shock** (bludgeoning). The target attempts a basic Fortitude save against your class DC. On a critical failure it also falls prone.
- **Flame Shock** (fire). Make an attack roll against the target's AC. **Success** full damage and persistent fire damage equal to *T*. **Critical Success** double damage and 1d4 persistent fire damage per *T*.
- **Frost Shock** (cold). The target attempts a basic Reflex save against your class DC. On a failure or critical failure it also takes a –10-foot status penalty to its Speeds until the start of your next turn.
- **Lightning Shock** (electricity). Make an attack roll against the target's AC; the range is 60 feet. **Success** full damage. **Critical Success** double damage.

Shock has no Defense line because the defense depends on the element.

**Free hand.** Like a Kineticist's impulses, Shock needs a free hand to shape the element. From 7th level, elemental channel removes this requirement.

## Base totems

Each element has three 1st-level totems: one that helps allies, one that hinders enemies, and one that damages or protects. Every number scales with totem might *T*.

| Element | Help | Hinder | Damage / protect |
| --- | --- | --- | --- |
| Earth | Stoneskin (physical resistance) | Earthbind (difficult terrain) | Stoneclaw (taunt, tough) |
| Fire | Flametongue (extra fire on Strikes) | Magma (area burn) | Searing (single-target burn) |
| Water | Healing Stream (healing) | Undertow (slows, pulls) | Cleansing (poison and disease, persistent damage) |
| Air | Swiftwind (Speed) | Capacitor (delayed stun burst) | Grounding (redirects ranged attacks) |

### Earth

**Stoneskin Totem** · Totem 1 · Earth, Shaman, Totem

**Aura** 15-foot emanation

You and your allies in the aura gain resistance 1 to bludgeoning, piercing and slashing damage (2 at *T* 3, 3 at *T* 5).

**Invocation** You and each ally in the aura gain temporary Hit Points equal to 2 + your level for 1 minute.

**Earthbind Totem** · Totem 1 · Earth, Shaman, Totem

**Aura** 15-foot emanation

The ground in the aura is difficult terrain for your enemies.

**Invocation** Each enemy standing on the ground in the aura attempts a Reflex save against your class DC. **Failure** It is immobilized until the end of its next turn or until it Escapes (DC equal to your class DC). **Critical Failure** As failure, and it falls prone.

**Stoneclaw Totem** · Totem 1 · Earth, Shaman, Totem

**Aura** 10-foot emanation

This totem's Hardness and Hit Points are doubled. Enemies in the aura take a –1 circumstance penalty to attack rolls against targets other than this totem (–2 at *T* 3 or higher).

**Invocation** The totem bursts into shards. Each enemy in the aura takes *T*d6 bludgeoning damage with a basic Reflex save against your class DC.

### Fire

**Flametongue Totem** · Totem 1 · Fire, Shaman, Totem

**Aura** 15-foot emanation

Your and your allies' weapon and unarmed Strikes against targets in the aura or made from inside it deal 1 extra fire damage (2 at *T* 3, 3 at *T* 5).

**Invocation** Until the start of your next turn, the first Strike that hits for you and each ally in the aura deals *T*d6 extra fire damage.

**Magma Totem** · Totem 1 · Fire, Shaman, Totem

**Aura** 10-foot emanation

**Pulse** Each enemy in the aura takes *T*d4 fire damage with a basic Reflex save against your class DC.

**Invocation** The ground erupts. Each enemy in the aura takes 2*T*d4 fire damage with a basic Reflex save against your class DC; on a failure it also takes persistent fire damage equal to *T*.

**Searing Totem** · Totem 1 · Fire, Shaman, Totem

**Pulse** One enemy within 30 feet of the totem takes *T*d6 fire damage with a basic Reflex save against your class DC.

**Invocation** Fire Nova: each enemy within a 10-foot emanation of the totem takes 2*T*d6 fire damage with a basic Reflex save against your class DC.

### Water

**Healing Stream Totem** · Totem 1 · Healing, Shaman, Totem, Vitality, Water

**Aura** 15-foot emanation

**Pulse** You or one ally in the aura regains *T*d4 Hit Points.

**Invocation** Healing Tide: you and each ally in the aura regain *T*d8 Hit Points.

**Undertow Totem** · Totem 1 · Shaman, Totem, Water

**Aura** 15-foot emanation

**Pulse** One enemy in the aura attempts a Fortitude save against your class DC. **Failure** It takes a –10-foot status penalty to its Speeds until the start of your next turn. **Critical Failure** As failure, and the current pulls it up to 10 feet toward the totem.

**Invocation** Each enemy in the aura takes 2*T*d4 bludgeoning damage with a basic Fortitude save against your class DC. On a critical failure it is also pulled up to 10 feet toward the totem.

**Cleansing Totem** · Totem 1 · Shaman, Totem, Water

**Aura** 15-foot emanation

You and your allies in the aura gain a +1 status bonus to saving throws against poison and disease (+2 at *T* 3 or higher).

**Pulse** One ally in the aura with persistent damage immediately attempts an extra flat check to end it.

**Invocation** One ally in the aura attempts a new save against one poison or disease affecting it. **Success** The stage drops by 1. **Critical Success** The stage drops by 2.

### Air

**Swiftwind Totem** · Totem 1 · Air, Shaman, Totem

**Aura** 15-foot emanation

You and your allies in the aura gain a +5-foot status bonus to your Speeds (+10 feet at *T* 3 or higher).

**Invocation** You and each ally in the aura can use a reaction to Step.

**Capacitor Totem** · Totem 1 · Air, Electricity, Shaman, Totem

**Aura** 10-foot emanation

**Pulse** The first time this totem pulses, it charges and does nothing else. The second time, it discharges: each enemy in the aura takes 2*T*d4 electricity damage with a basic Fortitude save against your class DC, and on a critical failure it is also stunned 1. The totem then returns to your bundle unspent.

**Invocation** The totem discharges early, charged or not, with the same effect as its second pulse. Unlike the normal discharge, this spends the totem.

**Grounding Totem** · Totem 1 · Air, Shaman, Totem

**Aura** 15-foot emanation

The first time each round an enemy targets a creature in the aura (not this totem) with a ranged attack or a spell that has a single target, the enemy attempts a DC 11 flat check. On a failure, the attack or spell targets this totem instead. Each time the totem draws an attack or spell this way and survives it, it stores 1 charge (maximum 3).

**Invocation** The totem hurls back what it grounded. One enemy within 30 feet of the totem takes *T*d4 electricity damage, plus *T*d4 per stored charge, with a basic Reflex save against your class DC.

## Rites

At 1st level you choose a rite: the ritual by which you carve and wake your totems. Two are drafted. Great Totem trades breadth for one big, sturdy totem. Confluence fuses totems of two elements into one. Both bend the core limits in different directions: Great Totem pays with bundle and actions, Confluence pays with risk.

|  | Great Totem | Confluence |
| --- | --- | --- |
| Rarity | Common | Common |
| Trained skill | Athletics | Crafting |
| Strong at | Holding a position, protecting allies, the strongest single totem | Breadth, freeing totem slots, combo effects |
| Weak at | Versatility: few totems, and losing the great one hurts | Fragility: one hit can destroy two totems' worth |
| Not X | Not Confluence: never more than one element per totem | Not Great Totem: totems stay small; power comes from pairing |
| 1st-level feature | Great Totem, Shelter of the Pillar | Fuse Totems, fusion bonuses |

### Rite of the Great Totem

*Motto: "One pillar holds up the sky."*

You carve your totems taller and wake older spirits in them. One great totem becomes the anchor of every fight.

**Great Totem (1st).** When you Plant a Totem, you can spend 2 actions instead of 1 and use two carved totems of the same element to plant a great totem. You can have only one great totem at a time. A great totem:

- is Medium and occupies its square, blocking movement like a creature;
- has triple the Hit Points and Hardness 3 × *T*;
- has Aura and Pulse emanations 10 feet larger, and range-based effects 30 feet longer;
- rolls damage and healing dice one size larger (d4 → d6, d6 → d8, d8 → d10), and its numerical bonuses, penalties and resistances increase by 1;
- counts as one totem toward your totem limit. When it is destroyed or Invoked, both carved totems are spent; when it returns to your bundle, both come back.

**Shelter of the Pillar** · Class action · Shaman, Totem

**Trigger** A Strike hits an ally adjacent to your great totem; **Actions** Reaction

The great totem leans into the blow. It takes the Strike's damage first, applying its Hardness. Any damage beyond what reduces it to 0 Hit Points goes to the original target.

**Rite features at higher levels**

**Bedrock Roots** · Rite feature 7 · Shaman, Totem

Your great totem drives its roots into the bedrock. It gains Hit Points equal to your level and can't be moved against your will, by forced movement or by any other effect. You can still move it with Project Totem.

**Elemental Guardian** · Rite feature 9 · Shaman, Summon, Totem

**Frequency** once per encounter

When you Invoke your great totem, you can release its spirit as an elemental instead of producing its Invocation. This works like [summon elemental](https://2e.aonprd.com/Spells.aspx?ID=1698) heightened to half your level rounded up: you summon a common elemental of the great totem's element, of the level that rank allows (5th at 9th level, 7th at 11th, 9th at 13th, 11th at 15th, 13th at 17th, 15th at 19th). It appears in the totem's space. It lasts 1 minute without being Sustained and acts at the end of your turn with 2 actions, which you choose. Both carved totems are spent as usual.

**Wide Shelter** · Rite feature 11 · Shaman, Totem

Shelter of the Pillar's trigger becomes "A Strike hits an ally within 10 feet of your great totem". When the great totem takes a Strike this way, apply its Hardness twice.

**Unbroken Pillar** · Rite feature 15 · Shaman, Totem

**Frequency** once per encounter

When your great totem is destroyed, it isn't spent. At the start of your next turn it re-forms in its square, or in the nearest unoccupied square, with half its maximum Hit Points. This answers durability in place of indestructible totems.

**World Pillar** · Rite feature 19 · Shaman, Totem

Your great totem becomes a landmark the spirits gather around. Its Aura and Pulse emanations become 60 feet, its dice grow two sizes instead of one (d4 → d8, d6 → d10, d8 → d12), and its numerical bonuses, penalties and resistances increase by 2 instead of 1.

### Rite of Confluence

*Motto: "Where fire meets water, there is steam."*

You carve paired totems that want to become one. When two elements meet, something new appears between them.

**Fuse Totems** · Class action · Concentrate, Manipulate, Shaman, Totem

**Requirements** Two of your planted totems of different elements are within 15 feet of each other; **Actions** 1 action

The two totems twist together into one confluence totem in the space of either. It keeps both totems' Auras, Pulses and Invocations, plus the fusion bonus of its pair (table below). It counts as one totem toward your totem limit but as both elements for "one per element". Its Hit Points equal the higher current Hit Points of the two, plus your level. Invoking it triggers both Invocations with a single Invoke Totem. When it is destroyed or Invoked, both carved totems are spent; when it returns to your bundle, both come back.

| Pair | Fusion | Fusion bonus |
| --- | --- | --- |
| Earth + fire | Magma | An enemy that ends its turn within 10 feet of the totem takes fire damage equal to *T*. |
| Earth + water | Mud | Enemies within 10 feet of the totem take a –1 circumstance penalty to Reflex saves. |
| Earth + air | Sandstorm | You and your allies within 10 feet of the totem gain a +1 circumstance bonus to AC against ranged attacks. |
| Fire + water | Steam | All creatures within 10 feet of the totem are concealed, allies and enemies alike. |
| Fire + air | Wildfire | When one of this totem's Pulses damages exactly one enemy, it also damages a second enemy within 10 feet of the first, using the same roll. |
| Water + air | Storm | Once per round, when an effect of this totem makes an enemy fail a save, that enemy also takes electricity damage equal to *T*. |

**Rite features at higher levels**

**Long Confluence** · Rite feature 7 · Shaman, Totem

Fuse Totems works on totems up to 30 feet apart, and the confluence totem appears in any unoccupied square on a line between them.

**Threefold Confluence** · Rite feature 9 · Shaman, Totem

When you Fuse Totems, you can fuse a confluence totem with a third planted totem of a third element. A threefold confluence totem keeps all three totems' Auras, Pulses and Invocations and gains the fusion bonuses of all three pairs. Its Hit Points equal the highest current Hit Points of the three plus twice your level. When it is destroyed or Invoked, all three carved totems are spent.

**Harmonized Spirits** · Rite feature 11 · Shaman, Totem

When you create a confluence totem, choose one of its elements. For "one per element", the confluence totem counts only as that element, so you can plant a new totem of each of its other elements.

**Primordial Confluence** · Rite feature 15 · Shaman, Totem

Fusion bonuses that deal damage equal to *T* deal twice that, and fusion bonuses of +1 or –1 become +2 or –2.

**Heart of the Elements** · Rite feature 19 · Shaman, Totem

**Frequency** once per day; **Requirements** You have a planted totem of each element (earth, fire, water, air) within 30 feet of you; **Actions** 2 actions

All four totems rush together into an avatar totem in the space of any of them. It keeps all four totems' Auras, Pulses and Invocations, gains all six fusion bonuses, counts as one totem toward your totem limit and as all four elements for "one per element". Its Hit Points equal the highest current Hit Points of the four plus three times your level. It lasts until the end of the encounter; when it ends or is destroyed, all four carved totems are spent.

## Shaman feats

You gain a shaman feat at 1st level and every even level. There are 37 feats in four groups:

- **New totems:** extra totems to plant.
- **Shock and weapons:** WoW's Stormstrike and imbues.
- **Totem-cost actions:** big actions that cost a carved totem, such as Chain Heal, Storm Chain, Bloodlust and Shattering Earth.
- **Rite feats:** feats for one rite only.

A feat that costs a carved totem uses up an unspent one from your bundle, so these are limited the same way totems are. Full stat blocks are in the appendix.

| Level | Feat | Effect | Rite |
| --- | --- | --- | --- |
| 1 | Elemental Imbuement | Your weapon deals extra damage of a planted element |  |
| 1 | Elemental Kinspeech | Recall Knowledge on elementals and spirits with Nature; talk to elementals |  |
| 1 | Storm Ward | Lightning wards that shock melee attackers |  |
| 1 | Tremor Totem | Earth totem against fear and mind control |  |
| 2 | Quick Carving | Restore one spent totem in a 10-minute rest |  |
| 2 | Stormstrike | Melee Strike with half your Shock's dice added |  |
| 2 | Windwall Totem | Air totem: resistance against ranged attacks |  |
| 2 | Kindred Carving | Great totem from two carved totems of different elements | Great Totem |
| 2 | Quick Fusion | Plant a totem and fuse it in one activity | Confluence |
| 4 | Chain Heal | Costs a water totem; healing that jumps to two more allies |  |
| 4 | Ghost Wolf | Spirit wolf form: +10 feet Speed |  |
| 4 | Spirit Link Totem | Water totem that shares damage between allies |  |
| 4 | Guardian's Rebuke | Shelter of the Pillar strikes back | Great Totem |
| 4 | Resilient Confluence | Confluence totems are sturdier | Confluence |
| 6 | Ancestral Guidance | Your Shock and pulse damage heals an ally |  |
| 6 | Forked Shock | Shock hits a second target |  |
| 6 | Totemic Recall | Recall all your totems with one action |  |
| 8 | Bloodlust | Costs a fire totem; you and nearby allies are quickened for a round |  |
| 8 | Deep-Carved Totems | Totems gain HP and AC |  |
| 8 | Storm Chain | Costs an air totem; lightning that jumps between four enemies |  |
| 10 | Greater Elemental Imbuement | Imbued Strikes get a rider per element (Windfury, Frostbrand) |  |
| 10 | Kindred Spirits | Plant two totems of one chosen element |  |
| 10 | Thunderstorm | Electric burst around you that pushes enemies away |  |
| 12 | Call of the Elements | Plant up to three totems with 2 actions |  |
| 12 | Lava Burst | Flame Shock crits against burning targets |  |
| 12 | Spirit Tide Totem | Water totem; its Invocation restores Focus Points |  |
| 14 | Ancestral Protection Totem | Earth totem that keeps one ally from dropping |  |
| 14 | Elemental Mastery | One Shock for 1 action |  |
| 14 | Shifting Confluence | Split or rebuild a confluence totem as a free action | Confluence |
| 14 | Twin Pillars | Two great totems at once | Great Totem |
| 16 | Shattering Earth | Costs an earth totem; earthquake area |  |
| 16 | Unshakable Totems | Totems take half damage from areas |  |
| 18 | Elemental Storm | One Shock per planted element in one activity |  |
| 18 | Totem Forest | Totem limit +1 |  |
| 20 | Ascendance | Once per day, become an elemental for 1 minute |  |
| 20 | Endless Bundle | Destroyed totems come back after each encounter |  |
| 20 | Reincarnation | Once per day, rise again from one of your totems |  |

## Appendix: Shaman feat stat blocks

### Level 1

**Elemental Imbuement** · Feat 1 · Manipulate, Shaman

**Requirements** You have a planted totem, and you are wielding a weapon or have a hand free for an unarmed attack; **Actions** 1 action

You draw the element of one of your planted totems into a weapon you wield, or into your fists. Until the end of the encounter, or until you use this action again, Strikes with it deal extra damage equal to *T*. The type depends on the element: bludgeoning for earth, fire for fire, cold for water, electricity for air.

**Elemental Kinspeech** · Feat 1 · Shaman

You can use Nature to Recall Knowledge about elementals and creatures with the spirit trait. You can speak with any elemental whose element matches one of your planted totems as if you shared a language, and you gain a +1 circumstance bonus to Diplomacy checks against such elementals.

**Storm Ward** · Feat 1 · Air, Electricity, Shaman

**Requirements** You have a planted air totem; **Actions** 1 action; **Duration** until the end of the encounter

Three crackling wards circle you. Once per round, when an adjacent creature hits you with a melee Strike, one ward strikes back: the creature takes *T*d6 electricity damage and the ward vanishes. The effect ends when the last ward is gone.

**Tremor Totem** · Feat 1 · Shaman

You learn the Tremor Totem, an earth totem.

**Tremor Totem** · Totem 1 · Earth, Shaman, Totem

**Area** 15-foot emanation (aura)

You and your allies in the aura gain a +1 status bonus to saving throws against fear and against effects that would make you controlled or fascinated (+2 at *T* 3 or higher).

**Pulse** One ally in the aura reduces its frightened value by 1.

**Invocation** Each ally in the aura reduces its frightened value by 2 and can attempt a new saving throw against one effect that makes it controlled or fascinated.

### Level 2

**Kindred Carving** · Feat 2 · Shaman

**Prerequisites** Rite of the Great Totem

You can plant a great totem from two carved totems of different elements. Choose one of the two elements: the great totem is that element's totem and counts only as that element for "one per element". You can still Shock with the other element while the great totem stands.

**Quick Carving** · Feat 2 · Shaman

**Frequency** once per hour

When you spend 10 minutes resting, such as to Refocus or Treat Wounds, you can also carve and awaken one spent carved totem. It returns to your bundle unspent, carved for any element you choose.

**Quick Fusion** · Feat 2 · Shaman, Totem

**Prerequisites** Rite of Confluence; **Requirements** You have an unspent carved totem and a planted totem; **Actions** 2 actions

You Plant a Totem within 15 feet of a planted totem of a different element, then Fuse Totems with the two.

**Stormstrike** · Feat 2 · Shaman

**Requirements** You have a planted totem and are wielding a melee weapon or have a hand free; **Actions** 2 actions

Make a melee Strike. On a hit, it deals extra damage equal to half your Shock dice (rounded up), of the type of one of your planted totems' elements: bludgeoning for earth, fire for fire, cold for water, electricity for air. The extra dice are doubled on a critical hit. Stormstrike counts as one attack for your multiple attack penalty.

**Windwall Totem** · Feat 2 · Shaman

You learn the Windwall Totem, an air totem.

**Windwall Totem** · Totem 2 · Air, Shaman, Totem

**Area** 15-foot emanation (aura)

You and your allies in the aura gain resistance 2 × *T* to physical damage from ranged attacks.

**Invocation** A gale bursts from the totem. Each enemy in the aura attempts a Fortitude save against your class DC.

**Failure** It is pushed 10 feet away from the totem.

**Critical Failure** It is pushed 20 feet away from the totem and falls prone.

### Level 4

**Chain Heal** · Feat 4 · Healing, Shaman, Vitality, Water

**Cost** 1 unspent carved water totem; **Actions** 2 actions; **Range** 30 feet; **Targets** 1 willing living creature, then up to 2 more

A ribbon of healing water flows through your allies. The first target regains 1d8 Hit Points per 2 levels you have (minimum 1d8) plus twice your level. The water then jumps to a second willing living creature within 15 feet of the first, which regains half that amount, and then to a third creature within 15 feet of the second, which regains a quarter.

**Ghost Wolf** · Feat 4 · Shaman

**Actions** 1 action; **Duration** 1 minute

Your body takes the shape of a spectral wolf. You gain a +10-foot status bonus to your Speed, and your own Earthbind Totems don't hinder you. You can't use actions with the manipulate trait except Plant Totem. You can Dismiss the effect.

**Guardian's Rebuke** · Feat 4 · Shaman, Totem

**Prerequisites** Rite of the Great Totem

When your great totem takes a Strike's damage with Shelter of the Pillar, the attacker takes *T*d6 damage of the great totem's element (bludgeoning for earth, fire for fire, cold for water, electricity for air).

**Resilient Confluence** · Feat 4 · Shaman, Totem

**Prerequisites** Rite of Confluence

Your confluence totems gain Hit Points equal to your level, and their Hardness increases by *T*.

**Spirit Link Totem** · Feat 4 · Shaman

You learn the Spirit Link Totem, a water totem.

**Spirit Link Totem** · Totem 4 · Shaman, Totem, Water

**Area** 15-foot emanation (aura)

The first time each round an ally in the aura takes damage, you can move up to half of that damage to another willing ally in the aura or to this totem. The totem applies its Hardness.

**Invocation** Until the start of your next turn, whenever an ally in the aura takes damage, the damage is split evenly among all allies in the aura (rounded up).

### Level 6

**Ancestral Guidance** · Feat 6 · Healing, Shaman, Vitality

**Frequency** once per 10 minutes; **Actions** 1 action; **Duration** 1 minute

Once per round, when your Shock or a totem's Pulse deals damage, one ally within 30 feet of you regains Hit Points equal to half that damage, up to your level.

**Forked Shock** · Feat 6 · Shaman

When you Shock, you can choose a second target within 15 feet of the first. Roll damage once with one die fewer, and resolve each target's save or attack roll separately. Both attack rolls use the same multiple attack penalty, and the penalty increases only once.

**Totemic Recall** · Feat 6 · Concentrate, Shaman, Totem

**Actions** 1 action; **Range** 120 feet

All your planted totems within range sink into the earth and return to your bundle unspent.

### Level 8

**Bloodlust** · Feat 8 · Fire, Shaman

**Frequency** once per day; **Cost** 1 unspent carved fire totem; **Actions** 2 actions; **Area** 30-foot emanation

You beat the war drum of the fire spirits. You and each ally in the area become quickened until the end of your or its next turn, and can use the extra action only to Strike or Stride.

**Deep-Carved Totems** · Feat 8 · Shaman, Totem

You carve your totems from heartwood and bedrock. Your totems gain Hit Points equal to your level and a +1 circumstance bonus to AC.

**Storm Chain** · Feat 8 · Air, Electricity, Shaman

**Cost** 1 unspent carved air totem; **Actions** 2 actions; **Range** 60 feet; **Targets** 1 creature, then up to 3 more

**Defense** basic Reflex against your class DC; **Damage** 1d8 electricity per 2 levels you have

Lightning leaps from your hand to the target, then to another creature within 15 feet of it, and so on, up to four creatures. No creature can be targeted twice. The chain ends if a target critically succeeds at its save.

### Level 10

**Greater Elemental Imbuement** · Feat 10 · Shaman

**Prerequisites** Elemental Imbuement

Once per round, when a Strike you imbued with Elemental Imbuement hits, add the rider of its element:

- **Earth (Rockbiter):** the target is pushed 5 feet away from you.
- **Fire (Flametongue):** the target takes persistent fire damage equal to *T*.
- **Water (Frostbrand):** the target takes a –10-foot status penalty to its Speeds until the start of your next turn.
- **Air (Windfury):** on a critical hit, you can make one more Strike with the same weapon against the same target as a free action. It counts toward your multiple attack penalty, and this rider can't trigger from it.

**Kindred Spirits** · Feat 10 · Shaman, Totem

During your daily preparations, choose one element. You can have two planted totems of that element at once, as long as they are different totems. Planting a third totem of that element returns one of the two to your bundle. Your totem limit doesn't change.

**Thunderstorm** · Feat 10 · Air, Electricity, Shaman

**Frequency** once per minute; **Requirements** You have a planted air totem; **Actions** 2 actions; **Area** 15-foot emanation

**Defense** basic Fortitude against your class DC; **Damage** 1d6 electricity per 2 levels you have

Thunder cracks around you. Each creature in the area takes the damage.

**Failure** It is also pushed 10 feet away from you.

**Critical Failure** It is also pushed 20 feet away from you and falls prone.

### Level 12

**Call of the Elements** · Feat 12 · Manipulate, Shaman, Totem

**Frequency** once per encounter; **Actions** 2 actions

You Plant a Totem up to three times, each of a different element.

**Lava Burst** · Feat 12 · Fire, Shaman

When you Flame Shock a creature that is taking persistent fire damage, a success on your attack roll becomes a critical success.

**Spirit Tide Totem** · Feat 12 · Shaman

You learn the Spirit Tide Totem, a water totem.

**Spirit Tide Totem** · Totem 12 · Shaman, Totem, Water

**Area** 15-foot emanation (aura)

You and your allies in the aura gain a +1 status bonus to Will saves.

**Invocation** Each ally in the aura that has a focus pool regains 1 Focus Point. You can Invoke a Spirit Tide Totem only once per day.

### Level 14

**Ancestral Protection Totem** · Feat 14 · Shaman

You learn the Ancestral Protection Totem, an earth totem.

**Ancestral Protection Totem** · Totem 14 · Earth, Shaman, Totem

**Area** 15-foot emanation (aura)

The first time an ally in the aura would be reduced to 0 Hit Points, it stays at 1 Hit Point instead, and the totem crumbles and is spent. This has no effect against death effects.

**Invocation** You and each ally in the aura gain temporary Hit Points equal to your level for 1 minute.

**Elemental Mastery** · Feat 14 · Shaman

**Frequency** once per 10 minutes; **Actions** Free action

The next time you Shock this turn, it takes 1 action instead of 2.

**Shifting Confluence** · Feat 14 · Shaman, Totem

**Prerequisites** Rite of Confluence; **Frequency** once per round; **Actions** Free action

Split one of your confluence totems back into its totems, in its square and adjacent squares, each with the confluence totem's current Hit Points divided evenly. Alternatively, swap one totem inside the confluence totem for another totem you know of the same element.

**Twin Pillars** · Feat 14 · Shaman, Totem

**Prerequisites** Rite of the Great Totem

You can have two great totems at once, of different elements. Shelter of the Pillar works with either.

### Level 16

**Shattering Earth** · Feat 16 · Earth, Shaman

**Cost** 1 unspent carved earth totem; **Actions** 3 actions; **Range** 120 feet; **Area** 30-foot burst; **Duration** 1 minute

**Defense** basic Reflex against your class DC; **Damage** 1d10 bludgeoning per 3 levels you have

The ground in the area heaves and splits. Each creature standing on the ground in the area takes the damage, and the area becomes greater difficult terrain for your enemies for the duration.

**Failure** It also falls prone.

**Critical Failure** It also falls prone and is immobilized until the end of its next turn.

**Unshakable Totems** · Feat 16 · Shaman, Totem

Your totems take half damage from area effects and can't be moved against your will.

### Level 18

**Elemental Storm** · Feat 18 · Shaman

**Frequency** once per minute; **Actions** 3 actions

You Shock once for each element you have planted, each with a different element and against a different target. Your multiple attack penalty applies after all of these Shocks.

**Totem Forest** · Feat 18 · Shaman, Totem

Your totem limit increases by 1.

### Level 20

**Ascendance** · Feat 20 · Shaman

**Frequency** once per day; **Actions** 1 action; **Duration** 1 minute

You become a living elemental. You gain resistance 10 to bludgeoning, fire, cold and electricity damage, Shock takes 1 action instead of 2, and your totems pulse at the start and at the end of your turn.

**Endless Bundle** · Feat 20 · Shaman, Totem

When an encounter ends, your totems that were destroyed during it return to your bundle unspent. Only Invoked totems and totems used as a Cost stay spent.

**Reincarnation** · Feat 20 · Shaman

**Frequency** once per day; **Trigger** You would die, and you have a planted totem

Your body crumbles to earth and reforms at one of your planted totems. At the start of your next turn you appear in an unoccupied square adjacent to it with half your maximum Hit Points, and you are no longer dying. That totem is spent.

## Sources

**Archives of Nethys (PF2e Remaster)**

- [Kineticist class](https://2e.aonprd.com/Classes.aspx?ID=23): chassis and proficiency levels
- [Animist class](https://2e.aonprd.com/Classes.aspx?ID=64): Wisdom, medium armor, the spirit-talker neighbour
- [Timber Sentinel](https://2e.aonprd.com/Feats.aspx?ID=4284) and [protector tree](https://2e.aonprd.com/Spells.aspx?ID=976): placed object with HP
- [Material statistics](https://2e.aonprd.com/Rules.aspx?ID=730): Hardness and HP of objects
- [Ignition](https://2e.aonprd.com/Spells.aspx?ID=1565): Shock damage curve
- [Floating flame](https://2e.aonprd.com/Spells.aspx?ID=1533): repeating damage benchmark
- [Heal](https://2e.aonprd.com/Spells.aspx?ID=1554): healing benchmark
- [Summon elemental](https://2e.aonprd.com/Spells.aspx?ID=1698) and its summon level table: Elemental Guardian
- [Chain lightning](https://2e.aonprd.com/Spells.aspx?ID=1462): Storm Chain benchmark
- [Haste](https://2e.aonprd.com/Spells.aspx?ID=1553): Bloodlust and Windfury benchmark

**World of Warcraft**

- [Wowhead: Shaman totems in Classic WoW](https://www.wowhead.com/classic/cn/guide/shaman-totems-classic-wow)
- [Icy Veins: Classic Restoration Shaman spell summary](https://www.icy-veins.com/wow-classic/restoration-shaman-healer-pve-spell-summary)
- [Warcraft Tavern: Classic shaman guide](https://www.warcrafttavern.com/wow-classic/guides/shaman): totem items as permanent reagents
- [Warcraft Wiki: Totem Bar](https://warcraft.wiki.gg/wiki/Totem_Bar): Call of the Elements
- [Warcraft Wiki: Totem of the Tundra](https://warcraft.wiki.gg/wiki/Totem_of_the_Tundra): a relic that counts as all four totem types
