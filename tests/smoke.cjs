const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const file = pathname === "/" ? path.join(root, "index.html") : path.resolve(root, "." + pathname);
  if (!file.startsWith(root + path.sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  fs.readFile(file, (error, bytes) => {
    if (error) {
      res.writeHead(404).end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
    res.end(bytes);
  });
});

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function addPlayers(page, inputSelector, names) {
  for (const name of names) {
    await page.locator(inputSelector).fill(name);
    await page.locator(inputSelector).press("Enter");
  }
}


async function testImpostor(page) {
  await page.locator('[data-game="impostor"]').click();
  await page.locator("#imp-events").selectOption("no");
  await page.locator("#imp-category").selectOption("comida");
  await addPlayers(page, "#imp-player-name", ["Aline", "Breno", "Cris"]);
  await page.locator("#imp-start").click();

  for (let player = 0; player < 3; player += 1) {
    await page.locator('[data-imp-action="reveal"]').click();
    assert.equal(await page.locator("#impostor-overlay .role-title").count(), 1, "Each participant should receive a private role reveal");
    await page.locator('[data-imp-action="next-role"]').click();
  }
  await page.locator('[data-imp-action="start-hints"]').click();
  for (let player = 0; player < 3; player += 1) {
    await page.locator(player === 2 ? '[data-imp-action="finish-hints"]' : '[data-imp-action="next-hint"]').click();
  }
  for (let voter = 0; voter < 3; voter += 1) {
    await page.locator('[data-imp-action="open-vote"]').click();
    await page.locator("[data-vote-skip]").click();
    await page.locator("#imp-confirm-vote").click();
  }
  assert.ok(await page.locator('#impostor-overlay [data-imp-action="next-round"]').isVisible(), "Impostor should resolve a no-elimination round");
  await page.locator('[data-imp-action="home"]').click();
}

async function testSync(page) {
  await page.locator('[data-game="sync"]').click();
  await page.locator("#sync-rounds").selectOption("3");
  await addPlayers(page, "#sync-player-name", ["Dani", "Eli", "Fábio"]);
  await page.locator('[data-sync-action="start"]').click();
  for (let round = 0; round < 3; round += 1) {
    for (let player = 0; player < 3; player += 1) {
      await page.locator('[data-sync-action="answer"]').click();
      await page.locator("#sync-answer").fill("sol");
      await page.locator("#sync-answer-form").locator('button[type="submit"]').click();
    }
    assert.equal(await page.locator("#sync-game-overlay .sync-answer-row.in-sync").count(), 3, "Matching answers should score all synchronized players");
    await page.locator(round < 2 ? '[data-sync-action="next"]' : '[data-sync-action="finish"]').click();
  }
  assert.equal(await page.locator("#sync-game-overlay .ranking-list .ranking-row").count(), 3);
  await page.locator('[data-sync-action="home"]').click();
}

async function testMime(page) {
  await page.locator('[data-game="mime"]').click();
  await page.locator("#mime-category").selectOption("animais");
  await page.locator("#mime-seconds").selectOption("45");
  await addPlayers(page, "#mime-player-name", ["Gabi", "Heitor", "Isa"]);
  await page.locator('[data-mime-action="start"]').click();
  for (let player = 0; player < 3; player += 1) {
    await page.locator('[data-mime-action="reveal"]').click();
    assert.ok((await page.locator(".mime-secret-card strong").textContent()).trim().length > 0, "Mímica should reveal a private word");
    await page.locator('[data-mime-action="start-timer"]').click();
    assert.equal(await page.locator("#mime-clock").textContent(), "45", "Mímica timer should start from the configured duration");
    await page.locator('[data-mime-action="correct"]').click();
    await page.locator('[data-mime-action="next"]').click();
  }
  assert.equal(await page.locator("#mime-game-overlay .ranking-list .ranking-row").count(), 3);
  await page.locator('[data-mime-action="home"]').click();
}

async function testStop(page) {
  await page.locator('[data-game="stop"]').click();
  await addPlayers(page, "#stop-player-name", ["Ana", "Bruno"]);
  await page.locator("#stop-rounds").selectOption("3");
  await page.locator("#stop-seconds").selectOption("45");
  await page.locator('[data-stop-action="start"]').click();

  for (let round = 0; round < 3; round += 1) {
    for (let player = 0; player < 2; player += 1) {
      await page.locator('[data-stop-action="begin-sheet"]').click();
      if (round === 0 && player === 0) await page.waitForTimeout(2600);
      const letter = (await page.locator(".stop-answer-header > div:first-child strong").textContent()).trim();
      const fields = page.locator('input[name^="answer-"]');
      assert.equal(await fields.count(), 8, "Stop should render all eight default categories");
      for (let i = 0; i < 8; i += 1) {
        await fields.nth(i).fill(letter + " palavra " + i);
      }
      await page.locator('#stop-answer-form button[type="submit"]').click();
    }

    for (let category = 0; category < 8; category += 1) {
      await page.locator('[data-stop-action="review-next"]').click();
    }
    assert.equal(await page.locator("#stop-game-overlay .result-hero").count(), 1, "Stop should resolve a completed round in its active overlay");
    if (round === 0) {
      const anaText = await page.locator("#stop-game-overlay .ranking-row").filter({ hasText: "Ana" }).locator(".stop-score-detail").textContent();
      const brunoText = await page.locator("#stop-game-overlay .ranking-row").filter({ hasText: "Bruno" }).locator(".stop-score-detail").textContent();
      const anaBonus = Number((anaText.match(/([0-9]+) tempo/) || [0, 0])[1]);
      const brunoBonus = Number((brunoText.match(/([0-9]+) tempo/) || [0, 0])[1]);
      assert.ok(brunoBonus > anaBonus, "A faster submission should earn a larger time bonus");
    }
    if (round < 2) await page.locator('[data-stop-action="next-round"]').click();
  }

  await page.locator('[data-stop-action="finish"]').click();
  assert.equal(await page.locator("#stop-game-overlay .ranking-list .ranking-row").count(), 2, "Stop should show a final ranking");
  await page.locator('[data-stop-action="home"]').click();
}

async function testWhoAmI(page) {
  await page.locator('[data-game="whoami"]').click();
  await addPlayers(page, "#who-player-name", ["Clara", "Davi"]);
  await page.locator("#who-seconds").selectOption("45");
  await page.locator('[data-who-action="start"]').click();

  await page.locator('[data-who-action="begin-turn"]').click();
  assert.ok((await page.locator(".who-phone-card strong").textContent()).trim().length > 0, "Who Am I should show a secret word to the group");
  await page.locator('[data-who-action="correct"]').click();
  assert.equal((await page.locator(".who-score-strip b").textContent()).trim(), "1", "A correct answer should add one point");
  await page.locator('[data-who-action="end-turn"]').click();
  await page.locator('[data-who-action="next-player"]').click();

  await page.locator('[data-who-action="begin-turn"]').click();
  await page.locator('[data-who-action="end-turn"]').click();
  await page.locator('[data-who-action="next-player"]').click();
  assert.equal(await page.locator("#whoami-game-overlay .ranking-list .ranking-row").count(), 2, "Who Am I should show a final ranking");
  await page.locator('[data-who-action="home"]').click();
}


async function testBattleship(page) {
  await page.locator('[data-game="battleship"]').click();
  await addPlayers(page, "#naval-player-name", ["Iris", "João"]);
  await page.locator('[data-naval-action="start"]').click();

  await page.locator('[data-naval-action="see-fleet"]').click();
  assert.equal(await page.locator("#battleship-game-overlay .naval-private-grid .naval-cell.has-ship").count(), 7, "First player fleet should contain seven ship cells");
  await page.locator('[data-naval-action="confirm-fleet"]').click();

  await page.locator('[data-naval-action="see-fleet"]').click();
  assert.equal(await page.locator("#battleship-game-overlay .naval-private-grid .naval-cell.has-ship").count(), 7, "Second player fleet should contain seven ship cells");
  await page.locator('[data-naval-action="confirm-fleet"]').click();

  await page.locator('[data-naval-action="ready-turn"]').click();
  assert.equal(await page.locator("#battleship-game-overlay .naval-target-grid [data-naval-cell]").count(), 49, "Target ocean should contain 49 coordinates");
  await page.locator("#battleship-game-overlay .naval-target-grid [data-naval-cell]:not(:disabled)").first().click();
  assert.equal(await page.locator("#battleship-game-overlay .result-hero").count(), 1, "First shot should produce a result");
  await page.locator('[data-naval-action="next-turn"]').click();

  await page.locator('[data-naval-action="ready-turn"]').click();
  assert.equal(await page.locator("#battleship-game-overlay .naval-target-grid [data-naval-cell]").count(), 49, "Second player should receive a separate target ocean");
  await page.locator(".naval-target-grid [data-naval-cell]:not(:disabled)").first().click();
  assert.equal(await page.locator("#battleship-game-overlay .result-hero").count(), 1, "Second shot should produce a result");
  await page.locator('[data-naval-action="home"]').click();
}


async function testIto(page) {
  await page.locator('[data-game="ito"]').click();
  await addPlayers(page, "#ito-player-name", ["Lia", "Nico", "Otávio"]);
  await page.locator('[data-ito-action="start"]').click();
  for (let i = 0; i < 3; i += 1) {
    await page.locator('[data-ito-action="show-number"]').click();
    assert.ok((await page.locator(".ito-secret-card strong").textContent()).trim().length > 0);
    await page.locator('[data-ito-action="memorized"]').click();
  }
  for (const clue of ["abacaxi", "bicicleta", "oceano"]) {
    await page.locator("#ito-clue").fill(clue);
    await page.locator("#ito-clue-form").locator('button[type="submit"]').click();
  }
  assert.equal(await page.locator("#ito-game-overlay .ito-order-card").count(), 3);
  await page.locator('[data-ito-move$=":1"]:not(:disabled)').first().click();
  await page.locator('[data-ito-action="resolve"]').click();
  assert.equal(await page.locator("#ito-game-overlay .ito-reveal-row").count(), 3);
  await page.locator('[data-ito-action="home"]').click();
}

async function testSpyfall(page) {
  await page.locator('[data-game="spyfall"]').click();
  await addPlayers(page, "#spy-player-name", ["Paula", "Rafa", "Téo"]);
  await page.locator("#spy-rounds").selectOption("3");
  await page.locator("#spy-duration").selectOption("180");
  await page.locator('[data-spy-action="start"]').click();
  for (let i = 0; i < 3; i += 1) {
    await page.locator('[data-spy-action="see-card"]').click();
    assert.equal(await page.locator(".spy-secret-card").count(), 1);
    await page.locator('[data-spy-action="memorized"]').click();
  }
  await page.locator('[data-spy-action="start-clock"]').click();
  await page.locator('[data-spy-action="vote-open"]').click();
  await page.locator('[data-spy-action="begin-vote"]').click();
  for (let i = 0; i < 3; i += 1) {
    const choices = page.locator("#spyfall-game-overlay [data-spy-vote]");
    assert.ok(await choices.count() >= 2, "Each Spyfall voter should be able to suspect another player");
    await choices.first().click();
  }
  if (await page.locator("#spyfall-game-overlay [data-spy-location]").count()) {
    await page.locator("#spyfall-game-overlay [data-spy-location]").first().click();
  }
  assert.equal(await page.locator("#spyfall-game-overlay .result-hero").count(), 1, "Spyfall should resolve a vote or spy guess");
  await page.locator('[data-spy-action="home"]').click();
}

async function testJustOne(page) {
  await page.locator('[data-game="justone"]').click();
  await addPlayers(page, "#just-player-name", ["Bia", "Caio", "Duda"]);
  await page.locator("#just-rounds").selectOption("5");
  await page.locator('[data-just-action="start"]').click();
  const firstClueGiver = await page.locator("#justone-game-overlay .game-heading h1").textContent();
  assert.match(firstClueGiver, /Caio/, "The first Just One clue must go to someone other than the first guesser");
  assert.doesNotMatch(firstClueGiver, /Bia/, "The guesser must not receive the secret clue card");
  let secretWord = "";
  for (const clue of ["dicaunicaum", "dicaunicadois"]) {
    await page.locator('[data-just-action="see-word"]').click();
    secretWord = (await page.locator(".just-secret-word strong").textContent()).trim();
    await page.locator("#just-clue").fill(clue);
    await page.locator("#just-clue-form").locator('button[type="submit"]').click();
  }
  assert.ok(secretWord.length > 0);
  await page.locator('[data-just-action="guess-ready"]').click();
  await page.locator("#just-guess").fill(secretWord);
  await page.locator("#just-guess-form").locator('button[type="submit"]').click();
  assert.equal(await page.locator("#justone-game-overlay .result-hero").count(), 1);
  await page.locator('[data-just-action="home"]').click();
}

async function testWavelength(page) {
  await page.locator('[data-game="wavelength"]').click();
  await addPlayers(page, "#wave-player-name", ["Enzo", "Fê", "Guto", "Hugo"]);
  await page.locator('[data-wave-action="start"]').click();
  await page.locator('[data-wave-action="see-target"]').click();
  await page.locator("#wave-clue").fill("café recém-passado");
  await page.locator("#wave-clue-form").locator('button[type="submit"]').click();
  await page.locator("#wave-slider").evaluate((element) => { element.value = "42"; element.dispatchEvent(new Event("input", { bubbles: true })); });
  assert.equal((await page.locator("#wave-guess-value").textContent()).trim(), "42%");
  await page.locator('[data-wave-action="reveal"]').click();
  assert.equal(await page.locator("#wavelength-game-overlay .result-hero").count(), 1);
  await page.locator('[data-wave-action="home"]').click();
}

async function testFiveSecond(page) {
  await page.locator('[data-game="fivesecond"]').click();
  await addPlayers(page, "#five-player-name", ["Ivo", "Jana"]);
  await page.locator("#five-turns").selectOption("1");
  await page.locator('[data-five-action="start"]').click();
  for (let i = 0; i < 2; i += 1) {
    await page.locator('[data-five-action="ready"]').click();
    assert.ok((await page.locator(".five-question-card h1").textContent()).trim().length > 0);
    await page.locator('[data-five-action="success"]').click();
    await page.locator('[data-five-action="next"]').click();
  }
  assert.equal(await page.locator("#fivesecond-game-overlay .ranking-list .ranking-row").count(), 2);
  await page.locator('[data-five-action="home"]').click();
}

async function testTwoTruths(page) {
  await page.locator('[data-game="twotruths"]').click();
  await addPlayers(page, "#truth-player-name", ["Luca", "Maya", "Noah"]);
  await page.locator('[data-truth-action="start"]').click();
  for (let player = 0; player < 3; player += 1) {
    await page.locator('[data-truth-action="write"]').click();
    for (let index = 0; index < 3; index += 1) {
      await page.locator('textarea[name="statement-' + index + '"]').fill("Afirmação " + (player + 1) + " item " + (index + 1));
    }
    await page.locator("#truth-statements-form").locator('button[type="submit"]').click();
  }
  for (let round = 0; round < 3; round += 1) {
    await page.locator('[data-truth-action="vote-start"]').click();
    for (let voter = 0; voter < 2; voter += 1) {
      await page.locator('#twotruths-game-overlay [data-truth-vote="2"]').click();
    }
    assert.equal(await page.locator("#twotruths-game-overlay .truth-result-statement").count(), 3);
    await page.locator('[data-truth-action="next"]').click();
  }
  assert.equal(await page.locator("#twotruths-game-overlay .ranking-list .ranking-row").count(), 3);
  await page.locator('[data-truth-action="home"]').click();
}

async function testMostLikely(page) {
  await page.locator('[data-game="mostlikely"]').click();
  await addPlayers(page, "#most-player-name", ["Olga", "Pietro", "Rui"]);
  await page.locator("#most-rounds").selectOption("5");
  await page.locator('[data-most-action="start"]').click();
  for (let round = 0; round < 5; round += 1) {
    for (let voter = 0; voter < 3; voter += 1) {
      assert.ok(await page.locator("#mostlikely-game-overlay [data-most-vote]").count() >= 2);
      await page.locator("#mostlikely-game-overlay [data-most-vote]").first().click();
    }
    assert.equal(await page.locator("#mostlikely-game-overlay .ranking-list .ranking-row").count(), 3);
    await page.locator('[data-most-action="next"]').click();
  }
  assert.equal(await page.locator("#mostlikely-game-overlay .ranking-list .ranking-row").count(), 3);
  await page.locator('[data-most-action="home"]').click();
}

async function testDetectivePawn(page) {
  await page.locator('[data-game="detective"]').click();
  await addPlayers(page, "#detective-player-name", ["Eva", "Felipe", "Gabi"]);
  await page.locator('[data-detective-action="start"]').click();

  for (let i = 0; i < 3; i += 1) {
    await page.locator('[data-detective-action="deal-see"]').click();
    await page.locator('[data-detective-action="deal-next"]').click();
  }
  await page.locator('[data-detective-action="roll"]').click();

  const pathStyles = await page.locator(".detective-path-tile").evaluateAll((elements) =>
    elements.map((element) => ({ left: element.style.left, top: element.style.top }))
  );
  assert.equal(pathStyles.length, 24, "Detective should render all 24 corridor spaces");
  assert.equal(new Set(pathStyles.map((point) => point.left + "|" + point.top)).size, 24, "All corridor spaces should have unique coordinates");
  assert.ok(pathStyles.every((point) => point.top.endsWith("%")), "Vertical map positions should use percentages, not pixels");

  const activePawn = page.locator(".detective-path-avatar.is-active").first();
  await activePawn.waitFor({ state: "visible" });
  const box = await activePawn.boundingBox();
  assert.ok(box && box.width >= 45 && box.height >= 60, "Active Detective portrait should be large enough to identify");

  const before = await activePawn.evaluate((element) => element.closest("[data-step]")?.dataset.step);
  const nextStep = page.locator(".detective-path-tile.is-reachable").first();
  assert.ok(await nextStep.count(), "There should be at least one reachable map step from the starting position");
  await nextStep.click();

  const afterNode = await page.locator(".detective-path-avatar.is-active").first().evaluate((element) => element.closest("[data-step]")?.dataset.step);
  assert.notEqual(afterNode, before, "The active portrait should follow the pawn after movement");
  const activeBadge = page.locator(".detective-active-player");
  assert.ok(await activeBadge.isVisible(), "The active character badge should remain visible");
  assert.match(await activeBadge.locator("em").textContent(), /Corredor [A-E][1-5]/, "The badge should report the exact corridor coordinate");
  assert.ok(await activeBadge.locator(".detective-active-pin").isVisible(), "The active pawn badge should say VOCÊ");
  await page.locator('#detective-game-overlay [data-detective-action="home"]').click();
}


async function testRoulette(page) {
  await page.locator('[data-game="roulette"]').click();
  await addPlayers(page, "#roulette-player-name", ["Rafa", "Sofia"]);
  await page.locator("#roulette-turns").selectOption("1");
  await page.locator('[data-roulette-action="start"]').click();
  for (let turn = 0; turn < 2; turn += 1) {
    await page.locator('[data-roulette-action="ready"]').click();
    await page.locator('[data-roulette-action="spin"]').click();
    await page.locator('[data-roulette-action="next"]').waitFor({ state: "visible", timeout: 5000 });
    await page.locator('[data-roulette-action="next"]').click();
  }
  assert.equal(await page.locator("#roulette-game-overlay .ranking-list .ranking-row").count(), 2);
  await page.locator('#roulette-game-overlay [data-roulette-action="home"]').click();
}

async function testDiceRace(page) {
  await page.locator('[data-game="dicerace"]').click();
  await addPlayers(page, "#dice-player-name", ["Téo", "Uma"]);
  await page.locator("#dice-target").selectOption("20");
  await page.locator('[data-dice-action="start"]').click();
  await page.locator('[data-dice-action="ready"]').click();
  await page.locator('[data-dice-action="roll"]').click();
  assert.ok(await page.locator('#dicerace-game-overlay [data-dice-action="home"]').count());
  await page.locator('#dicerace-game-overlay [data-dice-action="home"]').click();
}

async function testResistance(page) {
  await page.locator('[data-game="resistance"]').click();
  await addPlayers(page, "#res-player-name", ["Vivi", "Will", "Yasmin", "Zeca", "Ari"]);
  await page.locator('[data-res-action="start"]').click();
  for (let i = 0; i < 5; i += 1) await page.locator('[data-res-action="next-role"]').click();
  assert.equal(await page.locator("#resistance-game-overlay [data-res-action=toggle-player]").count(), 5);
  await page.locator("#resistance-game-overlay [data-res-action=toggle-player]").nth(0).click();
  await page.locator("#resistance-game-overlay [data-res-action=toggle-player]").nth(1).click();
  assert.equal(await page.locator("#res-propose").isEnabled(), true);
  await page.locator("#res-propose").click();
  for (let i = 0; i < 5; i += 1) await page.locator('[data-res-action="vote-yes"]').click();
  await page.locator('[data-res-action="begin-mission"]').click();
  await page.locator('[data-res-action="support"]').click();
  await page.locator('[data-res-action="support"]').click();
  assert.equal(await page.locator("#resistance-game-overlay .result-hero").count(), 1);
  await page.locator('#resistance-game-overlay [data-res-action="home"]').click();
}

async function testWerewolf(page) {
  await page.locator('[data-game="werewolf"]').click();
  await page.locator('[data-wolf-action="test-sound"]').click();
  assert.match(await page.locator("#wolf-sound-note").textContent(), /sinal de chamada/i);
  await addPlayers(page, "#wolf-player-name", ["Bia", "Caio", "Duda", "Enzo", "Fê"]);
  await page.locator("#wolf-prep-seconds").selectOption("3");
  await page.locator('[data-wolf-action="start"]').click();
  for (let i = 0; i < 5; i += 1) await page.locator('[data-wolf-action="next-role"]').click();
  assert.equal(await page.locator('[data-wolf-action="begin-night"]').count(), 1, "Werewolf should show a clear phone-placement briefing before night");
  await page.locator('[data-wolf-action="begin-night"]').click();
  await page.locator('[data-wolf-action="open-night-action"]').waitFor({ state: "visible", timeout: 5000 });
  assert.equal(await page.locator('[data-wolf-action="night-target"]').count(), 0, "Night targets stay hidden until the called role picks up the phone");
  await page.locator('[data-wolf-action="open-night-action"]').click();
  await page.locator('[data-wolf-action="night-target"]').first().click();
  await page.locator('[data-wolf-action="confirm-night-action"]').click();

  await page.locator('[data-wolf-action="open-night-action"]').waitFor({ state: "visible", timeout: 5000 });
  assert.match(await page.locator("#werewolf-game-overlay").textContent(), /Médico, acorde/i);
  await page.locator('[data-wolf-action="open-night-action"]').click();
  await page.locator('[data-wolf-action="night-target"]').first().click();
  await page.locator('[data-wolf-action="confirm-night-action"]').click();

  await page.locator('[data-wolf-action="open-night-action"]').waitFor({ state: "visible", timeout: 5000 });
  assert.match(await page.locator("#werewolf-game-overlay").textContent(), /Vidente, acorde/i);
  await page.locator('[data-wolf-action="open-night-action"]').click();
  await page.locator('[data-wolf-action="night-target"]').first().click();
  await page.locator('[data-wolf-action="confirm-night-action"]').click();
  assert.equal(await page.locator("#werewolf-game-overlay .result-hero").count(), 1, "The seer should see a private investigation result after confirming");
  await page.locator('[data-wolf-action="finish-seer-action"]').click();

  await page.locator('[data-wolf-action="day-start"]').waitFor({ state: "visible", timeout: 5000 });
  assert.match(await page.locator("#werewolf-game-overlay").textContent(), /Todos podem abrir os olhos/i);
  await page.locator('[data-wolf-action="day-start"]').click();
  while (await page.locator('#werewolf-game-overlay [data-wolf-action="day-vote"]').count()) {
    await page.locator('#werewolf-game-overlay [data-wolf-action="day-vote"]').first().click();
  }
  assert.equal(await page.locator("#werewolf-game-overlay .result-hero").count(), 1);
  await page.locator('#werewolf-game-overlay [data-wolf-action="home"]').click();
}

(async () => {
  const errors = [];
  await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  page.on("pageerror", (error) => errors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    assert.equal(await page.locator(".game-card").count(), 18, "Home should list eighteen games");
    await page.locator("#game-search").fill("Ito");
    assert.equal(await page.locator(".game-card:not(.is-filtered-out)").count(), 1, "Catalog search should isolate the matching game");
    await page.locator("#game-search").fill("");
    await page.locator('[data-game-filter="board"]').click();
    assert.equal(await page.locator(".game-card:not(.is-filtered-out)").count(), 1, "Board filter should isolate Battleship");
    await page.locator("#game-search").fill("");
    await page.locator('[data-game-filter="chance"]').click();
    assert.equal(await page.locator(".game-card:not(.is-filtered-out)").count(), 2, "Chance filter should isolate two games");
    await page.locator('[data-game-filter="all"]').click();
    const firstCardBox = await page.locator(".game-card").first().boundingBox();
    assert.ok(firstCardBox && firstCardBox.width >= 145, "Mobile game cards should be wide enough to read");
    const manifestResponse = await page.request.get("http://127.0.0.1:4173/manifest.webmanifest");
    assert.equal(manifestResponse.status(), 200, "PWA manifest should be served");
    const manifest = await manifestResponse.json();
    assert.equal(manifest.display, "standalone", "PWA should support standalone install mode");
    const workerReady = await Promise.race([
      page.evaluate(async () => {
        if (!("serviceWorker" in navigator)) return false;
        const registration = await navigator.serviceWorker.ready;
        return Boolean(registration.active);
      }),
      delay(12000).then(() => false)
    ]);
    assert.equal(workerReady, true, "Offline service worker should install and activate");
    await page.locator("#rules-open").click();
    assert.equal(await page.locator('[data-rule-tab]').count(), 18, "Rules should list eighteen game tabs");
    await page.locator("#rules-back").click();

    await testImpostor(page);
    await testSync(page);
    await testMime(page);
    await testStop(page);
    await testWhoAmI(page);
    await testBattleship(page);
    await testIto(page);
    await testSpyfall(page);
    await testJustOne(page);
    await testWavelength(page);
    await testFiveSecond(page);
    await testTwoTruths(page);
    await testMostLikely(page);
    await testRoulette(page);
    await testDiceRace(page);
    await testResistance(page);
    await testWerewolf(page);
    await testDetectivePawn(page);

    await page.locator("#ranking-open").click();
    assert.ok(await page.locator("#ranking-screen .visit-ranking-list .ranking-row").count() >= 3, "The visit ranking should include winners from completed games");
    await page.locator("#ranking-back").click();

    assert.deepEqual(errors, [], "No uncaught browser exceptions should occur");

    await page.reload({ waitUntil: "networkidle" });
    const controllerActive = await page.evaluate(() => Boolean(navigator.serviceWorker && navigator.serviceWorker.controller));
    assert.equal(controllerActive, true, "The service worker should control the loaded page before the offline check");
    await page.context().setOffline(true);
    try {
      await page.reload({ waitUntil: "domcontentloaded", timeout: 15000 });
      await page.locator(".game-card").first().waitFor({ state: "visible", timeout: 10000 });
      assert.equal(await page.locator(".game-card").count(), 18, "The cached home page should load all games while offline");
    } finally {
      await page.context().setOffline(false);
    }

    console.log("Party Hub browser smoke tests passed for all 18 games, including speed scoring and offline navigation.");
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});