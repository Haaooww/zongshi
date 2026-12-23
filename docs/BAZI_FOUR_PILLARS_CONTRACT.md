# BaZi four-pillar engine contract

The four-pillar calculator accepts local Gregorian birth date/time and explicit
local instants for 立春 and the relevant twelve 节 (Jie) boundaries.

It computes:
- Year pillar using 立春 as the year boundary.
- Month branch from the latest supplied Jie boundary; month stem by 五虎遁.
- Day pillar from the existing Julian-day-based 60-day cycle.
- Hour branch from the traditional two-hour branch intervals; hour stem by 五鼠遁.
- A selectable day rollover convention: midnight or 23:00 Zi-hour.

Important accuracy boundary:
- This is not an astronomical solar-term calculator. The caller must supply
  verified local交节 instants from a trusted almanac/ephemeris.
- Do not use approximate fixed Gregorian dates for solar terms.
- Inputs are local wall-clock values; no implicit device timezone or DST conversion
  occurs in this pure calculation module. A future birth-data UI must collect or
  resolve the IANA timezone and, where required, longitude/true-solar-time policy.
- Different BaZi schools differ on Zi-hour day rollover and true-solar-time usage;
  the convention is explicit and returned with the chart.
- 大运起运 calculation is intentionally excluded until direction and elapsed
  time-to-Jie rules are separately specified and validated.
