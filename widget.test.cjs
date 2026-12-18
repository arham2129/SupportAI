const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const bundle = readFileSync('server/public/widget/embed.iife.js', 'utf8');

function configRequest(apiUrl) {
  let request;
  runInNewContext(bundle, {
    URL,
    document: {
      currentScript: { src: 'https://chat.example:8443/widget/embed.iife.js?v=2' },
      readyState: 'complete',
    },
    window: { supportAIConfig: { widgetKey: 'sample', apiUrl } },
    fetch(url) {
      request = url;
      // Stop before rendering. Only the initial request URL matters here.
      return new Promise(() => {});
    },
  });
  return request;
}

test('the compiled widget uses the script origin including its port', () => {
  assert.equal(configRequest(), 'https://chat.example:8443/api/v1/widget/sample/config');
});

test('an explicit API base takes precedence over the script origin', () => {
  assert.equal(configRequest('https://api.example'), 'https://api.example/api/v1/widget/sample/config');
});
