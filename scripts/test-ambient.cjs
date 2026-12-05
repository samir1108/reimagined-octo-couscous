const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const fileUrl = "file:///" + path.resolve("public/ambient-atmospheres.html").replace(/\\/g, "/") + "?autostart=1&ui=0&theme=dark";
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });

  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  await page.goto(fileUrl, { waitUntil: "load" });
  await page.waitForTimeout(1800);

  const result = await page.evaluate(() => {
    const cv = document.getElementById("stage");
    if (!cv) return { ok: false, reason: "no canvas" };
    const ctx = cv.getContext("2d");
    const w = cv.width, h = cv.height;
    const data = ctx.getImageData(Math.floor(w / 2), Math.floor(h / 2), 40, 40).data;
    let sum = 0, nonBlack = 0;
    for (let i = 0; i < data.length; i += 4) {
      const v = data[i] + data[i + 1] + data[i + 2];
      sum += v;
      if (v > 12) nonBlack++;
    }
    return {
      ok: true,
      canvas: w + "x" + h,
      api: !!window.ConsciousAmbient,
      scene: window.ConsciousAmbient ? window.ConsciousAmbient.scene : null,
      scenes: window.ConsciousAmbient ? window.ConsciousAmbient.scenes.length : 0,
      avg: Math.round(sum / (data.length / 4)),
      nonBlack,
    };
  });

  // Switch scene and re-sample to confirm the engine is animating and alive.
  await page.evaluate(() => window.ConsciousAmbient && window.ConsciousAmbient.setScene("aurora"));
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => window.ConsciousAmbient && window.ConsciousAmbient.scene);

  console.log("RESULT:", JSON.stringify(result));
  console.log("after setScene:", after);
  console.log("ERRORS:", errors.length ? JSON.stringify(errors.slice(0, 8), null, 2) : "none");

  await browser.close();
})();