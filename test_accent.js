const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
  await page.goto('http://localhost:3000/dashboard');
  
  // Wait for settings tab to be accessible or go to settings
  await page.evaluate(() => {
    window.location.hash = '#settings';
  });
  
  await page.waitForTimeout(1000);
  
  await page.evaluate(() => {
    const dots = document.querySelectorAll('.settings-color-dot');
    console.log('Found dots:', dots.length);
    if(dots.length > 1) {
      dots[1].click();
    }
  });

  await page.waitForTimeout(500);

  const cssVars = await page.evaluate(() => {
    const html = document.documentElement;
    return {
      accentPrimary: html.style.getPropertyValue('--accent-primary')
    };
  });
  
  console.log('CSS Vars after click:', cssVars);

  await browser.close();
})();
