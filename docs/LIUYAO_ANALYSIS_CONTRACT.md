# Liuyao integrated analysis contract

Engine: `zongshi-liuyao-analysis`  
Current engine version: `0.2.0`

## Input contract

- Six complete original Na Jia lines and palace-derived hidden lines.
- Month construction branch and day branch, supplied by a caller that has selected a calendar/timezone/school convention.
- Optional selected six-kin category.
- If that category occurs more than once, an explicit candidate source (`明爻` or `伏神`) and position is required before the useful-god relation chain is calculated.
- Advance/retreat profile is explicit; the seven-pair table is default and the eight-pair extension is opt-in.

## Analysis layers

1. Month/day seasonal strength and element/branch relations.
2. Moving-line transformation, return-generation/control and branch-pair relations.
3. Advance/retreat recognition under the selected profile.
4. Hidden/flying line month/day strength and five-element relation.
5. Original, transformed, month and day branch interaction network, with source identities preserved.
6. Selected useful-god, original-god, taboo-god and enemy-god five-element relation chain, only after candidate resolution.

## Non-goals

This version does not claim to complete automatic judgement. It does not yet fully decide:
- 合化/合绊/冲散 and interaction priority;
- 暗动、日月破、墓绝、反吟伏吟;
- all school-specific hidden-line emergence rules;
- event-specific useful-god selection or response timing;
- calendar calculation of solar-term month boundary, Zi-hour day rollover or true solar time.

Each layer returns traceable data and its own rule version. No numeric 吉凶 score is synthesized. A multiple-candidate useful god blocks the relation chain until a candidate is explicitly selected.
