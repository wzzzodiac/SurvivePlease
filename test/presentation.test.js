import { test } from "node:test";
import assert from "node:assert/strict";
import { actorVisible, fillMatchHeader, fillResultCard } from "../src/presentation.js";
test("a casualty appears only in its own reveal/results, never in later rounds", () => {
  const dead = { id: "a", alive: false, s: 0.4 };
  for (const phase of ["reveal", "results"]) {
    assert.equal(
      actorVisible(dead, { phase, eliminated: [{ id: "a" }] }),
      true,
    );
    assert.equal(
      actorVisible(dead, { phase, eliminated: [{ id: "b" }] }),
      false,
    );
  }
  for (const phase of ["position", "shrink", "finished"])
    assert.equal(
      actorVisible(dead, { phase, eliminated: [{ id: "a" }] }),
      false,
    );
});
test("hidden living rivals have no visible avatar while revealed survivors remain visible", () => {
  assert.equal(
    actorVisible({ id: "a", alive: true }, { phase: "position" }),
    false,
  );
  assert.equal(
    actorVisible({ id: "a", alive: true, s: 0 }, { phase: "reveal" }),
    true,
  );
});

test("the header inserts room and round as literal text beside the mode icon", () => {
  const icon = {};
  const contents = [icon];
  const mode = { prepend: (text) => contents.unshift(text) };
  const round = {};
  const ui = {
    querySelector: (selector) => ({ ".mode-tag": mode, ".round strong": round })[selector],
  };
  fillMatchHeader(ui, 3, "A & B");
  assert.deepEqual(contents, ["ROOM / A & B ", icon]);
  assert.equal(round.textContent, "03");
  contents.shift();
  fillMatchHeader(ui, 12, null);
  assert.deepEqual(contents, ["PRACTICE / 3 BOTS ", icon]);
  assert.equal(round.textContent, "12");
});

test("the result keeps the winner's name literal and preserves each role's controls", () => {
  const game = {
    players: [{ id: "p", name: "Fox <3 & 'Bear'" }],
    winner: "p", round: 7, rings: 3, initialRings: 5, duel: true,
  };
  for (const [role, actions] of [
    ["practice", ["practice"]],
    ["host", ["rematch", "home"]],
    ["guest", ["home"]],
  ]) {
    const labels = { h1: {}, p: {} };
    const children = [];
    const card = {
      querySelector: (selector) => labels[selector],
      ownerDocument: { createElement: (tag) => ({ tag, dataset: {} }) },
      append: (node) => children.push(node),
    };
    const draw = role === "guest";
    fillResultCard(card, { ...game, draw }, role);
    assert.equal(labels.h1.textContent, draw ? "Draw!" : "Fox <3 & 'Bear' survives.");
    assert.equal(labels.p.textContent, "7 rounds · 3 shrinks");
    assert.deepEqual(
      children.filter((n) => n.tag === "button").map((n) => n.dataset.action),
      actions,
    );
    if (role === "guest")
      assert.equal(children[0].textContent, "Waiting for the host.");
  }
});
