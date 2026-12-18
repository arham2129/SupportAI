const test = require('node:test');
const assert = require('node:assert/strict');
const storage = new Map();
const localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};
Object.defineProperty(globalThis, 'localStorage', { value: localStorage });
global.window = { localStorage };
const api = require('./apps/web/lib/api-client').default;
const state = require('./apps/web/stores/useAuthStore').useAuthStore.getState;
const ok = data => ({ data: { data } });
const fail = async () => { throw new Error('rejected'); };
const login = () => state().login('user@example.com', 'test');
function checkSignedOut() {
  assert.equal(state().token, null);
  assert.equal(state().user, null);
  assert.deepEqual(state().workspaces, []);
  assert.equal(state().isLoading, false);
  assert.equal(localStorage.getItem('supportai-token'), null);
  assert.equal(JSON.parse(storage.get('supportai-auth')).state.token, null);
}

test('login errors cannot create a demo session', async () => {
  api.post = fail;
  await assert.rejects(login(), /rejected/);
  checkSignedOut();
});

test('profile failure discards a provisional token', async () => {
  api.post = async () => ok({ token: 'test' });
  api.get = fail;
  await assert.rejects(login(), /rejected/);
  checkSignedOut();
});

test('only verified memberships survive and expired sessions clear', async () => {
  api.post = async () => ok({ token: 'valid' });
  api.get = async (path, config) => {
    assert.equal(path, '/auth/me');
    assert.equal(config.headers.Authorization, 'Bearer valid');
    return ok({ id: '1', email: 'user@example.com', memberships: [
      { workspace: { id: 'w' }, role: 'MEMBER' },
    ] });
  };
  await login();
  assert.equal(state().currentWorkspaceId, 'w');
  assert.equal(state().getCurrentWorkspace().role, 'MEMBER');
  api.get = fail;
  await state().fetchMe();
  checkSignedOut();
});

test('NextAuth credentials cannot bypass an unavailable API', async t => {
  const axios = require('axios');
  t.mock.method(axios, 'post', fail);
  const { authOptions } = require('./apps/web/lib/auth');
  const provider = authOptions.providers[0].options;
  const user = await provider.authorize({ email: 'demo@supportai.dev', password: 'demo123' });
  assert.equal(user, null);
  assert.equal(axios.post.mock.callCount(), 1);
});
