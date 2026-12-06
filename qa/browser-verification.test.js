const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { test } = require("node:test");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mapping = JSON.parse(fs.readFileSync(path.join(root, "config/dataverse-mapping.json"), "utf8"));
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function startServer() {
  const routes = new Map([
    ["/app/index.html", ["app/index.html", "text/html; charset=utf-8"]],
    ["/app/schedule.html", ["app/schedule.html", "text/html; charset=utf-8"]],
    ["/config/dataverse-mapping.json", ["config/dataverse-mapping.json", "application/json; charset=utf-8"]]
  ]);
  const server = http.createServer((request, response) => {
    if (request.method !== "GET") {
      response.writeHead(405).end();
      return;
    }

    const route = routes.get(new URL(request.url, "http://127.0.0.1").pathname);
    if (!route) {
      response.writeHead(404).end();
      return;
    }

    response.writeHead(200, { "Content-Type": route[1] });
    response.end(fs.readFileSync(path.join(root, route[0])));
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}/app/index.html`,
    scheduleUrl: `http://127.0.0.1:${port}/app/schedule.html`,
    close: () => new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    })
  };
}

test("public landing page displays contact details without exposing the internal scheduler", async () => {
  const server = await startServer();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(server.url);

    assert.equal(await page.locator('a[href="tel:+15632359136"]').count(), 3);
    assert.match(await page.locator("#contact").innerText(), /Tommy Brokus, Owner/);
    assert.match(await page.locator("#contact").innerText(), /Dubuque, Iowa 52001/);
    assert.match(await page.locator("#contact").innerText(), /Iowa · Illinois · Wisconsin/);
    assert.match(await page.locator("#contact").innerText(), /8:00 AM–5:00 PM/);
    assert.match(await page.locator("#quote").innerText(), /REQUEST A QUOTE/i);
    assert.equal(await page.locator("#quoteForm input[required], #quoteForm select[required], #quoteForm textarea[required]").count(), 5);
    assert.equal(await page.locator('a[href="mailto:tommybrokus052184@gmail.com"]').count(), 2);
    assert.equal(await page.locator("#serviceRows").count(), 0);
    assert.doesNotMatch(await page.locator("body").innerText(), /Northstar Logistics|Service Schedule/);
    assert.equal(await page.locator('a[href="#schedule"], a[href="schedule.html"]').count(), 0);
    const pageWidth = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }));
    assert.equal(pageWidth.scroll, pageWidth.client, "public landing page should not overflow on mobile");
  } finally {
    if (browser) await browser.close();
    await server.close();
  }
});

test("browser CRUD and Dataverse mapping work on desktop and mobile", async () => {
  assert.equal(mapping.primaryKey, "id");
  assert.equal(mapping.fields.id.dataverseLogicalName, "tfw_serviceid");
  assert.equal(mapping.fields.id.type, "Uniqueidentifier");

  const server = await startServer();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    for (const viewport of [
      { name: "desktop", width: 1280, height: 800, columns: 2 },
      { name: "mobile", width: 390, height: 844, columns: 1 }
    ]) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
      try {
        const page = await context.newPage();
        const browserErrors = [];
        page.on("console", message => {
          if (message.type() === "error") browserErrors.push(`console: ${message.text()}`);
        });
        page.on("pageerror", error => browserErrors.push(`page: ${error.message}`));

        await page.goto(server.scheduleUrl);
        assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, nofollow");
        assert.match(await page.locator(".notice").innerText(), /not password-protected/);
        assert.match(await page.locator(".notice").innerText(), /stored in this browser only/);
        assert.equal(await page.locator("#serviceRows tr").count(), 3);
        const seedIds = await page.locator("#serviceRows button[data-action='edit']")
          .evaluateAll(buttons => buttons.map(button => button.dataset.id));
        assert.equal(seedIds.length, 3);
        assert(seedIds.every(id => uuidPattern.test(id)), "seed IDs must be UUIDs");

        assert.deepEqual(await page.locator("#service option").allTextContents(), mapping.fields.service.choices);
        assert.deepEqual(await page.locator("#status option").allTextContents(), mapping.fields.status.choices);
        assert.equal(await page.locator("#customer").getAttribute("maxlength"), String(mapping.fields.customer.length));
        assert.equal(await page.locator("#vehicle").getAttribute("maxlength"), String(mapping.fields.vehicle.length));
        assert.equal(await page.locator("#date").getAttribute("type"), "date");
        const formFieldIds = await page.locator("#serviceForm input:not([type='hidden']), #serviceForm select")
          .evaluateAll(elements => elements.map(element => element.id).sort());
        assert.deepEqual(formFieldIds, Object.keys(mapping.fields).filter(field => field !== mapping.primaryKey).sort());

        const formGridColumns = await page.locator(".form-grid")
          .evaluate(element => getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length);
        assert.equal(formGridColumns, viewport.columns);
        const dashboardColumns = await page.locator(".dashboard")
          .evaluate(element => getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length);
        assert.equal(dashboardColumns, viewport.columns);

        await page.getByRole("button", { name: /New Service/ }).click();
        const requiredFields = Object.entries(mapping.fields)
          .filter(([name, field]) => name !== mapping.primaryKey && field.required)
          .map(([name]) => name)
          .sort();
        for (const field of requiredFields) {
          assert.equal(await page.locator(`#${field}`).getAttribute("required"), "");
          await page.locator(`#${field}`).evaluate(element => { element.value = ""; });
        }
        const invalidFields = await page.locator("#serviceForm input:not([type='hidden']), #serviceForm select")
          .evaluateAll(elements => elements.filter(element => !element.checkValidity()).map(element => element.id).sort());
        assert.deepEqual(invalidFields, requiredFields);
        await page.getByRole("button", { name: "Cancel" }).click();

        await page.getByRole("button", { name: /New Service/ }).click();
        await page.locator("#customer").fill("QA CRUD Customer");
        await page.locator("#vehicle").fill("QA Unit 900");
        await page.locator("#service").selectOption({ label: "Full Detail" });
        await page.locator("#date").fill("2026-12-15");
        await page.locator("#status").selectOption({ label: "Scheduled" });
        await page.getByRole("button", { name: "Save Service" }).click();

        let row = page.locator("#serviceRows tr").filter({ hasText: "QA CRUD Customer" });
        await row.waitFor();
        const rendered = await row.innerText();
        for (const value of ["QA Unit 900", "Full Detail", "2026-12-15", "Scheduled"]) {
          assert(rendered.includes(value), `created service is missing ${value}`);
        }
        let services = await page.evaluate(() => JSON.parse(localStorage.getItem("tommys-fleet-services")));
        let created = services.find(item => item.customer === "QA CRUD Customer");
        assert(created);
        assert.deepEqual(Object.keys(created).sort(), Object.keys(mapping.fields).sort());
        assert(uuidPattern.test(created.id), "created ID must be a UUID");
        const createdId = created.id;

        await page.reload();
        row = page.locator("#serviceRows tr").filter({ hasText: "QA CRUD Customer" });
        await row.getByRole("button", { name: "Edit" }).click();
        await page.locator("#customer").fill("QA CRUD Edited");
        await page.locator("#status").selectOption({ label: "Completed" });
        await page.getByRole("button", { name: "Save Service" }).click();
        row = page.locator("#serviceRows tr").filter({ hasText: "QA CRUD Edited" });
        await row.waitFor();
        services = await page.evaluate(() => JSON.parse(localStorage.getItem("tommys-fleet-services")));
        created = services.find(item => item.customer === "QA CRUD Edited");
        assert.equal(created.id, createdId, "editing must preserve the primary key");
        assert((await row.innerText()).includes("Completed"));

        await row.getByRole("button", { name: "Edit" }).click();
        await page.locator("#customer").fill("QA Cancelled Edit");
        await page.getByRole("button", { name: "Cancel" }).click();
        row = page.locator("#serviceRows tr").filter({ hasText: "QA CRUD Edited" });
        assert.equal(await row.count(), 1);
        assert.equal(await page.locator("#serviceRows tr").filter({ hasText: "QA Cancelled Edit" }).count(), 0);

        const cancelDialogPromise = page.waitForEvent("dialog");
        const cancelDeleteClick = row.getByRole("button", { name: "Delete" }).click();
        const cancelDialog = await cancelDialogPromise;
        assert.equal(cancelDialog.type(), "confirm");
        assert.match(cancelDialog.message(), /QA CRUD Edited/);
        await cancelDialog.dismiss();
        await cancelDeleteClick;
        assert.equal(await page.locator("#serviceRows tr").filter({ hasText: "QA CRUD Edited" }).count(), 1);

        const confirmDialogPromise = page.waitForEvent("dialog");
        const confirmDeleteClick = row.getByRole("button", { name: "Delete" }).click();
        const confirmDialog = await confirmDialogPromise;
        await confirmDialog.accept();
        await confirmDeleteClick;
        assert.equal(await page.locator("#serviceRows tr").filter({ hasText: "QA CRUD Edited" }).count(), 0);
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("tommys-fleet-services")).length), 3);

        const dispatchDates = await page.evaluate(() => {
          const format = date => [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
          ].join("-");
          const today = new Date();
          const past = new Date(today);
          const upcoming = new Date(today);
          past.setDate(past.getDate() - 2);
          upcoming.setDate(upcoming.getDate() + 2);
          return { today: format(today), past: format(past), upcoming: format(upcoming) };
        });
        await page.evaluate(({ today, past, upcoming }) => {
          localStorage.setItem("tommys-fleet-services", JSON.stringify([
            { id: "00000000-0000-4000-8000-000000000011", customer: "Today Dispatch", vehicle: "Unit-Today", service: "Exterior Wash", date: today, status: "In Progress" },
            { id: "00000000-0000-4000-8000-000000000012", customer: "Future Dispatch", vehicle: "Unit-Future", service: "Full Detail", date: upcoming, status: "Scheduled" },
            { id: "00000000-0000-4000-8000-000000000013", customer: "Past Dispatch", vehicle: "Unit-Past", service: "Metal Polishing", date: past, status: "Scheduled" },
            { id: "00000000-0000-4000-8000-000000000014", customer: "Completed Dispatch", vehicle: "Unit-Done", service: "Exterior Wash", date: upcoming, status: "Completed" }
          ]));
        }, dispatchDates);
        await page.reload();

        assert.match(await page.locator("#todayCount").innerText(), /^1 service$/);
        assert.match(await page.locator("#upcomingCount").innerText(), /^1 service$/);
        assert.match(await page.locator("#todayServices").innerText(), /Today Dispatch/);
        assert.match(await page.locator("#upcomingServices").innerText(), /Future Dispatch/);
        assert.doesNotMatch(await page.locator("#upcomingServices").innerText(), /Completed Dispatch/);
        assert.deepEqual(
          await page.locator("#serviceRows tr").evaluateAll(rows => rows.map(row => row.dataset.id)),
          [
            "00000000-0000-4000-8000-000000000011",
            "00000000-0000-4000-8000-000000000012",
            "00000000-0000-4000-8000-000000000013",
            "00000000-0000-4000-8000-000000000014"
          ],
          "today and upcoming services should precede past and completed services"
        );

        await page.locator("#searchInput").fill("Today Dispatch");
        assert.deepEqual(
          await page.locator("#serviceRows tr").evaluateAll(rows => rows.map(row => row.dataset.id)),
          ["00000000-0000-4000-8000-000000000011"]
        );
        await page.locator("#searchInput").fill("Unit-Future");
        assert.deepEqual(
          await page.locator("#serviceRows tr").evaluateAll(rows => rows.map(row => row.dataset.id)),
          ["00000000-0000-4000-8000-000000000012"]
        );

        await page.locator("#searchInput").fill("");
        await page.locator("#statusFilter").selectOption("Scheduled");
        assert.deepEqual(
          await page.locator("#serviceRows tr").evaluateAll(rows => rows.map(row => row.dataset.id)),
          [
            "00000000-0000-4000-8000-000000000012",
            "00000000-0000-4000-8000-000000000013"
          ]
        );
        assert.match(await page.locator("#todayCount").innerText(), /^0 services$/);
        assert.match(await page.locator("#upcomingCount").innerText(), /^1 service$/);
        await page.locator("#statusFilter").selectOption("");
        await page.locator("#dateFrom").fill(dispatchDates.today);
        await page.locator("#dateTo").fill(dispatchDates.upcoming);
        assert.deepEqual(
          await page.locator("#serviceRows tr").evaluateAll(rows => rows.map(row => row.dataset.id)),
          [
            "00000000-0000-4000-8000-000000000011",
            "00000000-0000-4000-8000-000000000012",
            "00000000-0000-4000-8000-000000000014"
          ],
          "date range should include both endpoints and keep completed work last"
        );
        assert.match(await page.locator("#todayCount").innerText(), /^1 service$/);
        assert.match(await page.locator("#upcomingCount").innerText(), /^1 service$/);

        if (viewport.name === "mobile") {
          const tableScrolls = await page.locator("table").evaluate(table =>
            table.scrollWidth > table.clientWidth && getComputedStyle(table).overflowX === "auto");
          assert(tableScrolls, "mobile schedule should scroll horizontally");
        }
        assert.deepEqual(browserErrors, [], `${viewport.name} browser errors: ${browserErrors.join("; ")}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    if (browser) await browser.close();
    await server.close();
  }
});
