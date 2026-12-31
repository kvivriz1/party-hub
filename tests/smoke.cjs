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

async function testStop(page) {
  await page.locator('[data-game="stop"]').click();
  await addPlayers(page, "#stop-player-name", ["Ana", "Bruno"]);
  await page.locator("#stop-rounds").selectOption("3");
  await page.locator("#stop-seconds").selectOption("45");
  await page.locator('[data-stop-action="start"]').click();

  for (let round = 0; round < 3; round += 1) {
    for (let player = 0; player < 2; player += 1) {
      await page.locator('[data-stop-action="begin-sheet"]').click();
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
    assert.equal(await page.locator(".result-hero").count(), 1, "Stop should resolve a completed round");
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
}

(async () => {
  const errors = [];
  await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  page.on("pageerror", (error) => errors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    assert.equal(await page.locator(".game-card").count(), 7, "Home should list seven games");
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
    assert.equal(await page.locator('[data-rule-tab]').count(), 7, "Rules should list seven game tabs");
    await page.locator("#rules-back").click();

    await testStop(page);
    await testWhoAmI(page);
    await testBattleship(page);
    await testDetectivePawn(page);

    assert.deepEqual(errors, [], "No uncaught browser exceptions should occur");

    await page.reload({ waitUntil: "networkidle" });
    const controllerActive = await page.evaluate(() => Boolean(navigator.serviceWorker && navigator.serviceWorker.controller));
    assert.equal(controllerActive, true, "The service worker should control the loaded page before the offline check");
    await page.context().setOffline(true);
    try {
      await page.reload({ waitUntil: "domcontentloaded", timeout: 15000 });
      await page.locator(".game-card").first().waitFor({ state: "visible", timeout: 10000 });
      assert.equal(await page.locator(".game-card").count(), 7, "The cached home page should load all games while offline");
    } finally {
      await page.context().setOffline(false);
    }

    console.log("Party Hub browser smoke tests passed, including offline navigation.");
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});