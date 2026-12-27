import test from "node:test";
import assert from "node:assert/strict";
import {normalizeBirthDateInput,normalizeBirthTimeInput} from "./bazi-input-normalizer";

test("birth date normalizer accepts ISO, Malaysian day-first and compact forms",()=>{
  assert.deepEqual(normalizeBirthDateInput("1990-01-25"),{value:"1990-01-25",valid:true});
  assert.deepEqual(normalizeBirthDateInput("25/01/1990"),{value:"1990-01-25",valid:true});
  assert.deepEqual(normalizeBirthDateInput("25-1-1990"),{value:"1990-01-25",valid:true});
  assert.deepEqual(normalizeBirthDateInput("19900125"),{value:"1990-01-25",valid:true});
  assert.deepEqual(normalizeBirthDateInput("1990年1月25日"),{value:"1990-01-25",valid:true});
});

test("birth date normalizer rejects impossible dates and ambiguous partial values",()=>{
  assert.equal(normalizeBirthDateInput("31/02/1990").valid,false);
  assert.equal(normalizeBirthDateInput("29/02/1900").valid,false);
  assert.equal(normalizeBirthDateInput("29/02/2000").valid,true);
  assert.equal(normalizeBirthDateInput("01/02/90").valid,false);
  assert.equal(normalizeBirthDateInput("").valid,false);
});

test("birth time normalizer accepts 24-hour, compact and spoken Chinese forms",()=>{
  assert.equal(normalizeBirthTimeInput("08:30").value,"08:30");
  assert.equal(normalizeBirthTimeInput("0830").value,"08:30");
  assert.equal(normalizeBirthTimeInput("830").value,"08:30");
  assert.equal(normalizeBirthTimeInput("早上8点半").value,"08:30");
  assert.equal(normalizeBirthTimeInput("晚上8:30").value,"20:30");
  assert.equal(normalizeBirthTimeInput("8pm").value,"20:00");
  assert.equal(normalizeBirthTimeInput("12am").value,"00:00");
  assert.equal(normalizeBirthTimeInput("12pm").value,"12:00");
  assert.equal(normalizeBirthTimeInput("午夜").value,"00:00");
  assert.equal(normalizeBirthTimeInput("晚上12点").value,"00:00");
  assert.equal(normalizeBirthTimeInput("半夜12点半").value,"00:30");
  assert.equal(normalizeBirthTimeInput("中午").value,"12:00");
});

test("birth time normalizer rejects impossible times",()=>{
  assert.equal(normalizeBirthTimeInput("24:00").valid,false);
  assert.equal(normalizeBirthTimeInput("8:75").valid,false);
  assert.equal(normalizeBirthTimeInput("13pm").valid,false);
  assert.equal(normalizeBirthTimeInput("").valid,false);
});
