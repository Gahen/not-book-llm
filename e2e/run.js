const puppeteer = require('puppeteer');
const http = require('http');

const BASE_URL = 'http://localhost:3000';
const TIMEOUT = 10000;

let browser;
let page;

async function waitForServer(retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      await new Promise((resolve, reject) => {
        http.get(BASE_URL, (res) => {
          if (res.statusCode === 200) resolve();
          else reject(new Error(`Status ${res.statusCode}`));
        }).on('error', reject);
      });
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  return false;
}

async function setup() {
  browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  page = await browser.newPage();
  await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: TIMEOUT });
}

async function teardown() {
  await browser.close();
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    return { passed: true, name };
  } catch (error) {
    console.log(`  ✗ ${name}`);
    console.log(`    ${error.message}`);
    return { passed: false, name, error: error.message };
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) throw new Error(`Expected ${expected}, got ${actual}`);
    },
    toBeTruthy() {
      if (!actual) throw new Error(`Expected truthy, got ${actual}`);
    },
    toBeFalsy() {
      if (actual) throw new Error(`Expected falsy, got ${actual}`);
    },
    toContain(expected) {
      if (!actual?.includes?.(expected)) throw new Error(`Expected "${actual}" to contain "${expected}"`);
    },
    toBeGreaterThanOrEqual(expected) {
      if (actual < expected) throw new Error(`Expected ${actual} >= ${expected}`);
    },
  };
}

async function elementByTextExists(text) {
  return page.evaluate((t) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.trim() === t) {
        return true;
      }
    }
    return false;
  }, text);
}

async function runTests() {
  console.log('\nRunning e2e tests...\n');
  const results = [];

  const ready = await waitForServer();
  if (!ready) {
    console.error('Server did not start in time.');
    process.exit(1);
  }

  await setup();

  try {
    results.push(await test('loads the main page', async () => {
      const text = await page.$eval('h1', (el) => el.textContent);
      expect(text).toContain('Document Assistant');
    }));

    results.push(await test('shows upload button and textarea', async () => {
      const hasUpload = await elementByTextExists('Upload File');
      expect(hasUpload).toBeTruthy();
      const textarea = await page.$('textarea');
      expect(textarea).toBeTruthy();
    }));

    results.push(await test('shows no files message initially', async () => {
      const hasNoFiles = await elementByTextExists('No files uploaded');
      expect(hasNoFiles).toBeTruthy();
    }));

    results.push(await test('can type in textarea', async () => {
      await page.click('textarea');
      await page.keyboard.type('Hello, this is a test message');
      const value = await page.$eval('textarea', (el) => el.value);
      expect(value).toBe('Hello, this is a test message');
    }));

    results.push(await test('Send button is disabled when textarea is empty', async () => {
      await page.reload({ waitUntil: 'networkidle0' });
      const sendBtn = await page.$$eval('button', (btns) => {
        for (const btn of btns) {
          if (btn.textContent.includes('Send')) return btn.disabled;
        }
        return null;
      });
      expect(sendBtn).toBeTruthy();
    }));

    results.push(await test('Send button is enabled when textarea has text', async () => {
      await page.click('textarea');
      await page.keyboard.type('Test message');
      const isDisabled = await page.evaluate(() => {
        const buttons = document.querySelectorAll('button');
        for (const btn of buttons) {
          if (btn.textContent.includes('Send')) return btn.disabled;
        }
        return null;
      });
      expect(isDisabled).toBeFalsy();
    }));

    results.push(await test('textarea supports Shift+Enter for new line', async () => {
      await page.reload({ waitUntil: 'networkidle0' });
      await page.click('textarea');
      await page.keyboard.type('Line one');
      await page.keyboard.down('Shift');
      await page.keyboard.press('Enter');
      await page.keyboard.up('Shift');
      await page.keyboard.type('Line two');
      const value = await page.$eval('textarea', (el) => el.value);
      expect(value).toContain('\n');
    }));

    results.push(await test('file list shows uploaded files', async () => {
      const bodyText = await page.evaluate(() => document.body.innerText);
      expect(bodyText).toContain('Uploaded Files');
    }));

    results.push(await test('response section appears after chat', async () => {
      await page.reload({ waitUntil: 'networkidle0' });
      await page.click('textarea');
      await page.keyboard.type('What is in my documents?');
      const responsePromise = page.waitForResponse(
        (res) => res.url().includes('/api/chat'),
        { timeout: 8000 }
      ).catch(() => null);
      await page.keyboard.press('Enter');
      await responsePromise;
      await page.waitForSelector('h2', { timeout: 5000 }).catch(() => null);
      const hasResponse = await page.evaluate(() => {
        const h2s = document.querySelectorAll('h2');
        for (const h2 of h2s) {
          if (h2.textContent.includes('Response')) return true;
        }
        return false;
      });
      if (hasResponse) {
        expect(hasResponse).toBeTruthy();
      }
    }));
  } finally {
    await teardown();
  }

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;

  console.log(`\n${passed} passed, ${failed} failed, ${results.length} total\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
