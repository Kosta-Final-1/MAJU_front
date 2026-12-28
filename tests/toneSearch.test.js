import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import {
  addChips, addToneToDraft, applyToneSearch, clearAppliedTone, clearToneOf, clearToneSearch, failToneSearch,
  finishToneSearch, getToneSearch, isToneTarget, linkToneToDraft, moveToneToSettings, startToneSearch,
} from "../src/utils/persona/toneSearch.js";

const found = { personalityKeywords: ["다정한", "장난스러운"], speechStyleKeywords: ["반말", "애교 섞인"] };
const start = (jobId = 1, personaId = null) =>
  startToneSearch({ jobId, speakerName: "짱구", target: { personaId, isSettings: false } });

beforeEach(() => clearToneSearch());

test("직접 고른 것은 남기고 없는 것만 더해서 같은 말이 두 번 들어가지 않는다", () => {
  assert.deepEqual(addChips(["다정한", "차분한"], ["다정한", "장난스러운"]), ["다정한", "차분한", "장난스러운"]);
  assert.deepEqual(addChips([], ["반말", "반말", " 반말 "]), ["반말"]);
});

test("찾은 것이 없으면 직접 고른 것을 그대로 둔다", () => {
  assert.deepEqual(addChips(["다정한"], []), ["다정한"]);
  assert.deepEqual(addChips(["다정한"], undefined), ["다정한"]);
});

test("저장 칸을 넘칠 만큼 많으면 넘치는 것은 더하지 않는다", () => {
  const many = Array.from({ length: 400 }, (_, index) => `성격${index}`);
  const merged = addChips(["다정한"], many);
  assert.equal(merged[0], "다정한");
  assert.ok(merged.join(",").length <= 800);
});

test("초안에는 성격과 말투만 더하고 말투 메모와 다른 칸은 그대로 둔다", () => {
  const draft = { name: "짱구", personalityDescription: "다정한,차분한", speechStyle: "반말\n밥은 먹었어?", backgroundRules: "친구" };
  assert.deepEqual(addToneToDraft(draft, found), {
    name: "짱구",
    personalityDescription: "다정한,차분한,장난스러운",
    speechStyle: "반말,애교 섞인\n밥은 먹었어?",
    backgroundRules: "친구",
  });
  assert.equal(addToneToDraft({ personalityDescription: null, speechStyle: null }, found).speechStyle, "반말,애교 섞인");
});

test("같은 결과를 두 번 더해도 늘어나지 않는다", () => {
  const once = addToneToDraft({ personalityDescription: "", speechStyle: "" }, found);
  assert.deepEqual(addToneToDraft(once, found), once);
});

test("새로 시작한 뒤 늦게 온 이전 분석의 답은 무시한다", () => {
  start(1);
  start(2);
  finishToneSearch(1, found);
  failToneSearch(1, "실패");
  assert.equal(getToneSearch().status, "RUNNING");
  finishToneSearch(2, found);
  assert.equal(getToneSearch().status, "FOUND");
});

test("적용하고 저장한 분석만 지운다", () => {
  start(1);
  clearAppliedTone(1);
  assert.equal(getToneSearch().jobId, 1);
  finishToneSearch(1, found);
  applyToneSearch(1);
  clearAppliedTone(undefined);
  assert.equal(getToneSearch().status, "APPLIED");
  clearAppliedTone(1);
  assert.equal(getToneSearch(), null);
});

test("새 페르소나의 분석은 저장한 초안으로, 완성하면 설정 화면으로 이어진다", () => {
  start(1);
  linkToneToDraft(5);
  assert.ok(isToneTarget(getToneSearch().target, "5"));
  linkToneToDraft(6);
  assert.ok(isToneTarget(getToneSearch().target, 5));
  moveToneToSettings("5");
  assert.ok(isToneTarget(getToneSearch().target, "5", true));
  clearToneOf(6);
  assert.notEqual(getToneSearch(), null);
  clearToneOf("5");
  assert.equal(getToneSearch(), null);
});
