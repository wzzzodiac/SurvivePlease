// A death belongs to one resolution; old casualties never reappear.
export function actorVisible(p, state) {
  if (p.s === undefined) return false;
  if (p.alive) return true;
  return (
    ["reveal", "results"].includes(state?.phase) &&
    state.eliminated.some((e) => e.id === p.id)
  );
}

export function fillMatchHeader(ui, round, code) {
  const label = code === null ? "PRACTICE / 3 BOTS" : "ROOM / " + code;
  ui.querySelector(".mode-tag").prepend(label + " ");
  ui.querySelector(".round strong").textContent = String(round).padStart(2, "0");
}

export function fillResultCard(card, game, role) {
  const winner = game.players.find((p) => p.id === game.winner);
  const shrinks = game.initialRings - game.rings + (game.duel ? 1 : 0);
  card.querySelector("h1").textContent = game.draw
    ? "Draw!"
    : (winner?.name || "Winner") + " survives.";
  card.querySelector("p").textContent = `${game.round} rounds · ${shrinks} shrinks`;

  function button(action, label, style) {
    const node = card.ownerDocument.createElement("button");
    node.className = style;
    node.dataset.action = action;
    node.textContent = label;
    card.append(node);
  }
  if (role === "practice") {
    button("practice", "Play again ↗", "primary");
    return;
  }
  if (role === "host") {
    button("rematch", "Rematch ↗", "primary");
  } else {
    const notice = card.ownerDocument.createElement("p");
    notice.className = "micro";
    notice.textContent = "Waiting for the host.";
    card.append(notice);
  }
  button("home", "Leave room ↗", "secondary");
}
