const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const fileUrl = "file:///" + path.resolve("public/ambient-atmospheres.html").replace(/\\/g, "/") + "?autostart=1&ui=0&theme=dark";
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  await page.goto(fileUrl, { waitUntil: "load" });
  await page.waitForTimeout(1200);

  const res = await page.evaluate(() => {
    const a = window.ConsciousAmbient;
    if (!a) return { ok: false };
    a.setScene("embers");
    a.setTheme("light");
    a.setVolume(0.5);
    a.unmute();
    a.mute();
    a.setTheme("dark");
    a.setScene("mesh");
    return { ok: true, scene: a.scene };
  });

  await page.waitForTimeout(500);
  console.log("API:", JSON.stringify(res));
  console.log("ERRORS:", errors.length ? JSON.stringify(errors.slice(0, 5)) : "none");
  await browser.close();
})();