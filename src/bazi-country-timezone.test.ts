import test from "node:test";
import assert from "node:assert/strict";
import { getCountryTimezoneOffsetMinutes } from "./bazi-country-timezone";

test("birth country timezone uses the local civil date and country timezone",()=>{
 assert.equal(getCountryTimezoneOffsetMinutes("马来西亚","1990-01-25","08:30"),480);
 assert.equal(getCountryTimezoneOffsetMinutes("印度","1990-01-25","08:30"),330);
 assert.equal(getCountryTimezoneOffsetMinutes("美国（纽约）","2024-01-15","08:30"),-300);
});
