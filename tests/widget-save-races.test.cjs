const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const root = path.resolve(__dirname, '..');
const ts = require(path.join(root, 'node_modules/typescript'));

function evaluate(filename, mocks) {
  let source = fs.readFileSync(path.join(root, filename), 'utf8');
  if (filename.endsWith('/settings.tsx')) {
    source = source.replace('  if (!profile) {\n    return <View', '  return saveCoin;\n  if (!profile) {\n    return <View');
  }
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => {
    assert.ok(Object.hasOwn(mocks, name), 'missing mock for ' + name);
    return mocks[name];
  }, module, module.exports);
  return module.exports;
}

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}
const flush = () => new Promise(resolve => setImmediate(resolve));
const session = (id, access_token = 'test-token-' + id) => ({
  access_token, user: { id, email: id + '@example.test' },
});
const profile = (id, display_name = id) => ({
  id, email: id + '@example.test', display_name, sobriety_date: '2013-01-01',
});

function fixture({ startSession = session('alice'), preview = false } = {}) {
  const storage = new Map([
    ['v1ce_email', 'alice@example.test'],
    ['v1ce_onboarding_version', '1'],
  ]);
  const shared = new Map();
  const pngs = new Set();
  const pendingPhotos = [];
  const pendingReads = [];
  const queries = [];
  const states = [];
  let effects = [];
  let cursor = 0;
  let listener;
  let currentSession = startSession;
  let heldStorage;
  let heldSignOut;
  let published = 0;
  let generation = 0;
  const keys = new Set([
    'v1ce_widget_profile_v1',
    'v1ce_widget_coin_design_v2',
    'v1ce_widget_selected_friends',
  ]);
  const asyncStorage = {
    getItem(key) { return heldStorage?.promise ?? Promise.resolve(storage.get(key) ?? null); },
    async setItem(key, value) { storage.set(key, value); },
    async removeItem(key) { storage.delete(key); },
    async multiRemove(names) { names.forEach(key => storage.delete(key)); },
  };
  class ExtensionStorage {
    set(key, value) {
      shared.set(key, value);
      if (key === 'v1ce_widget_coin_design_v2') published++;
    }
    remove(key) { shared.delete(key); }
    static reloadWidget() {}
  }
  const cache = evaluate('lib/widgetCache.ts', {
    '@react-native-async-storage/async-storage': asyncStorage,
    'react-native': { Platform: { OS: 'ios' } },
    'expo-modules-core': { uuid: { v4: () => String(++generation) } },
    '@bacons/apple-targets': { ExtensionStorage },
    '@/modules/v1ce-widget-data/src': {},
    './coinDesign': { buildCoinDesign: () => ({}), coinInputFromProfile: x => x, normalizeShape: x => x },
    '../constants/coin': { normalizeNumberStyle: x => x },
    './widgetPhoto': { cacheWidgetPhoto: (id, url) => {
      const download = deferred();
      pendingPhotos.push({ id, url, ...download });
      return download.promise;
    } },
    '@/modules/v1ce-coin-renderer/src': { V1CECoinRenderer: {
      renderSnapshot(json) {
        const request = JSON.parse(json);
        const face = request.hideDefaultFreeFrom ? 'large-back' : request.showBack ? 'back' : 'front';
        const file = '/snapshots/v1ce-coin-3d-' + request.ownerSnapshotGeneration + '-' + face + '.png';
        pngs.add(file);
        return file;
      },
      clearSnapshots() { pngs.clear(); },
    } },
    './milestoneDuration': {},
    './timeDisplay': { formatProgress: () => '13 years' },
    '@/constants/app': { daysSince: () => 4749 },
  });
  function depsMatch(previous, next) {
    return previous && next && previous.length === next.length && previous.every((item, i) => Object.is(item, next[i]));
  }
  const react = {
    createContext: () => ({ Provider: Symbol('Provider') }),
    useState(initial) {
      const pos = cursor++;
      states[pos] ??= { value: initial };
      return [states[pos].value, next => { states[pos].value = next; }];
    },
    useRef(current) {
      const pos = cursor++;
      return states[pos] ??= { current };
    },
    useMemo(factory, deps) {
      const pos = cursor++;
      if (!depsMatch(states[pos]?.deps, deps)) states[pos] = { value: factory(), deps };
      return states[pos].value;
    },
    useCallback(fn, deps) { return react.useMemo(() => fn, deps); },
    useEffect(effect, deps) {
      const pos = cursor++;
      if (depsMatch(states[pos]?.deps, deps)) return;
      states[pos] = { deps, cleanup: states[pos]?.cleanup };
      effects.push(() => {
        states[pos].cleanup?.();
        states[pos].cleanup = effect();
      });
    },
  };
  const { AuthProvider } = evaluate('context/AuthContext.tsx', {
    react,
    'react/jsx-runtime': { jsx: (_component, props) => props.value },
    '@react-native-async-storage/async-storage': asyncStorage,
    '@/lib/supabase': {
      TABLES: { SobrietyProfile: 'profiles' },
      supabase: {
        auth: {
          getSession: async () => ({ data: { session: currentSession } }),
          onAuthStateChange(callback) {
            listener = callback;
            return { data: { subscription: { unsubscribe() {} } } };
          },
          async signInAnonymously() {
            return { data: { session: null } };
          },
          async signOut() {
            if (heldSignOut) await heldSignOut.promise;
            listener('SIGNED_OUT', null);
          },
        },
        from(table) {
          assert.equal(table, 'profiles');
          return { select: () => ({ eq: (column, identity) => ({
            maybeSingle() {
              queries.push({ column, identity });
              const response = deferred();
              pendingReads.push({ column, identity, ...response });
              return response.promise;
            },
          }) }) };
        },
      },
    },
    '@/lib/widgetCache': cache,
    '@/lib/widgetFriendsSync': { refreshWidgetFriendsForUser: async () => {} },
    '@/lib/loungePreviewData': { LOUNGE_PREVIEW_ENABLED: preview },
    '@/lib/localDesignTestProfile': { LOCAL_DESIGN_TEST_PROFILE: preview ? profile('alice') : null },
  });
  return {
    cache, storage, shared, pngs, pendingPhotos, queries,
    get published() { return published; },
    render() {
      cursor = 0;
      effects = [];
      const value = AuthProvider({ children: null });
      effects.forEach(effect => effect());
      return value;
    },
    emit(event, session) { currentSession = session; return listener?.(event, session); },
    getSession: async () => ({ data: { session: currentSession } }),
    holdStorage() {
      heldStorage = deferred();
      return () => {
        heldStorage.resolve(storage.get('v1ce_email'));
        heldStorage = null;
      };
    },
    holdSignOut() {
      heldSignOut = deferred();
      return () => heldSignOut.resolve();
    },
    finishRead(expectedIdentity, data) {
      const read = pendingReads.shift();
      assert.equal(read?.identity, expectedIdentity);
      read.resolve({ data });
    },
    assertCleared() {
      for (const key of keys) {
        assert.equal(storage.has(key), false, 'local ' + key);
        assert.equal(shared.has(key), false, 'app group ' + key);
      }
      assert.equal(shared.has('v1ce_widget_ready'), false);
      assert.equal(pngs.size, 0);
      assert.equal(this.render().user, null);
      assert.equal(this.render().profile, null);
    },
  };
}

async function signedIn() {
  const f = fixture();
  f.render();
  await flush();
  f.finishRead('alice', profile('alice'));
  await flush();
  const auth = f.render();
  assert.equal(auth.profile.id, 'alice');
  assert.equal(f.pngs.size, 3);
  f.shared.set('v1ce_widget_selected_friends', '[]');
  f.storage.set('v1ce_widget_selected_friends', '[]');
  return { f, auth };
}

test('explicit sign-out clears owner state and PNGs and rejects concurrent stale refreshes', async () => {
  const { f, auth } = await signedIn();
  auth.setProfile({ ...profile('alice'), coin_photo: 'https://photo.invalid/coin.png' });
  f.render();
  assert.equal(f.pendingPhotos.length, 1);
  const first = auth.refreshProfile();
  const second = auth.refreshProfile();
  await flush();
  const releaseSignOut = f.holdSignOut();
  const signOut = auth.signOut();
  f.finishRead('alice', profile('alice', 'stale first'));
  f.finishRead('alice', profile('alice', 'stale second'));
  await Promise.all([first, second]);
  assert.notEqual(f.render().profile?.display_name, 'stale second');
  f.pendingPhotos.shift().resolve('late-coin.png');
  await flush();
  f.assertCleared();
  assert.equal(f.published, 1);
  releaseSignOut();
  await signOut;
  f.assertCleared();
  assert.equal(f.published, 1);
});

for (const event of ['SIGNED_OUT', 'TOKEN_REFRESHED']) {
  test(event + ' with no session clears owner state and invalidates an in-flight widget photo', async () => {
    const { f, auth } = await signedIn();
    auth.setProfile({ ...profile('alice'), avatar_url: 'https://photo.invalid/alice.png' });
    f.render();
    assert.equal(f.pendingPhotos.length, 1);
    f.emit(event, null);
    await flush();
    f.pendingPhotos.shift().resolve('late-alice.png');
    await flush();
    f.assertCleared();
    assert.equal(f.published, 1);
  });
}

test('account switch fences in-flight and stale-render refresh callbacks across identity transition', async () => {
  const { f, auth } = await signedIn();
  const beforeSwitch = auth.refreshProfile();
  await flush();
  const releaseStorage = f.holdStorage();
  f.emit('SIGNED_IN', session('bob'));
  const staleRender = auth.refreshProfile();
  await flush();
  assert.deepEqual(f.queries.slice(1), [{ column: 'id', identity: 'alice' }]);
  f.finishRead('alice', profile('alice', 'stale Alice'));
  await beforeSwitch;
  assert.notEqual(f.render().profile?.display_name, 'stale Alice');
  releaseStorage();
  await flush();
  f.finishRead('bob', profile('bob'));
  await Promise.all([staleRender, flush()]);
  const incoming = f.render();
  assert.equal(incoming.user.id, 'bob');
  assert.equal(incoming.profile.id, 'bob');
  const state = JSON.parse(f.shared.get('v1ce_widget_coin_design_v2'));
  assert.equal(state.userId, 'bob');
});

test('same user ID with changed email fences an older email fallback lookup', async () => {
  const { f, auth } = await signedIn();
  const older = auth.refreshProfile();
  await flush();
  f.finishRead('alice', null);
  await flush();
  f.emit('USER_UPDATED', { user: { id: 'alice', email: 'new@example.test' } });
  await flush();
  f.finishRead('alice@example.test', profile('alice', 'stale email'));
  await older;
  assert.notEqual(f.render().profile?.display_name, 'stale email');
  f.finishRead('alice', profile('alice', 'changed email identity'));
  await Promise.all([older, flush()]);
  const incoming = f.render();
  assert.equal(incoming.user.email, 'new@example.test');
  assert.equal(incoming.profile.display_name, 'changed email identity');
});

function settingsSave(f, auth, { getSession = f.getSession } = {}) {
  const response = deferred();
  const requestStarted = deferred();
  const effects = [];
  const alerts = [];
  let listener;
  const mocks = {
    react: {
      useEffect() {},
      useState(value) {
        return [value, next => effects.push(['state', value, next])];
      },
    },
    'react/jsx-runtime': {},
    'react-native': { Alert: { alert: (...args) => alerts.push(args) }, StyleSheet: { create: x => x } },
    'expo-router': { useRouter() {} },
    '@/context/AuthContext': { useAuth: () => ({
      ...auth,
      setProfile: next => { effects.push(['setProfile', next]); auth.setProfile(next); },
      refreshProfile: () => { effects.push(['refreshProfile']); return auth.refreshProfile(); },
    }) },
    '@/context/ThemeContext': { useTheme: () => ({}) },
    '@/context/PremiumContext': { usePremium: () => ({ isPremium: false }) },
    '@/lib/supabase': {
      TABLES: { SobrietyProfile: 'profiles' },
      supabase: {
        auth: { getSession, onAuthStateChange(callback) {
          listener = callback;
          return { data: { subscription: { unsubscribe() { listener = undefined; } } } };
        } },
        from: table => ({
          update: () => ({ eq: (field, id) => ({ select: () => ({
            maybeSingle() {
              assert.equal(table, 'profiles');
              assert.equal(field, 'id');
              assert.equal(id, 'alice');
              requestStarted.resolve();
              return response.promise;
            },
          }) }) }),
        }),
      },
    },
    '@/hooks/useColors': { useColors: () => ({}) },
    '@/lib/i18n': { useTranslation: () => ({}) },
    '@/constants/typography': { fonts: {} },
    '@/constants/app': {},
    '@/lib/widgetCache': {
      async writeWidgetProfileSnapshot(next, signal) {
        effects.push(['snapshot', next]);
        await f.cache.writeWidgetProfileSnapshot(next, signal);
      },
    },
    '@/components/coin/SobrietyCoin': {},
    '@/components/coin/CoinBackDecoration': {},
    '@/components/customize/ShapePicker': {},
    '@/components/customize/ColorPicker': {},
    '@/constants/coinFonts': { normalizeCoinFont: x => x || 'default' },
    '@/components/customize/NumberStylePicker': {},
    '@/components/settings/RotatingTextSettings': {},
    '@/lib/rotatingTextPrefs': { DEFAULT_ROTATING_PREFS: {} },
  };
  const save = evaluate('app/(tabs)/settings.tsx', mocks).default();
  return { save, requestStarted, response, effects, alerts, emit: (...args) => listener(...args), get subscribed() { return !!listener; } };
}

for (const event of ['SIGNED_OUT', 'account switch', 'sign out and back in', 'Supabase-only switch', 'preview sign out and back in', 'same user with replacement token']) {
  test('pending settings save + ' + event, async () => {
    const { f, auth } = await signedIn();
    let override;
    const run = settingsSave(f, auth, {
      getSession: () => override ? Promise.resolve({ data: { session: override } }) : f.getSession(),
    });
    const save = run.save();
    await run.requestStarted.promise;
    let release;
    if (event === 'account switch') {
      release = f.holdStorage();
      f.emit('SIGNED_IN', session('bob'));
    } else if (event === 'preview sign out and back in') {
      run.emit('SIGNED_OUT', null);
      run.emit('SIGNED_IN', session('alice'));
    } else if (event === 'Supabase-only switch') {
      override = session('bob');
    } else if (event === 'same user with replacement token') {
      override = session('alice', 'replacement-token');
    } else {
      f.emit('SIGNED_OUT', null);
      if (event === 'sign out and back in') {
        release = f.holdStorage();
        f.emit('SIGNED_IN', session('alice'));
      }
    }
    run.response.resolve({ data: profile('alice', 'finished stale save'), error: null });
    await save;
    assert.deepEqual(run.effects, [['state', false, true], ['state', false, false]]);
    assert.deepEqual(run.alerts, []);
    assert.equal(run.subscribed, false);
    if (release) {
      release();
      await flush();
      const incoming = event === 'account switch' ? 'bob' : 'alice';
      f.finishRead(incoming, profile(incoming));
      await flush();
    }
  });
}

test('successful same-session coin save writes widget, updates profile, and refreshes', async () => {
  const { f, auth } = await signedIn();
  const run = settingsSave(f, auth);
  const save = run.save();
  await run.requestStarted.promise;
  const updated = profile('alice', 'saved coin');
  run.response.resolve({ data: updated, error: null });
  await flush();
  assert.deepEqual(run.effects, [
    ['state', false, true], ['snapshot', updated], ['setProfile', updated], ['refreshProfile'],
  ]);
  f.finishRead('alice', updated);
  await save;
  assert.deepEqual(run.effects.at(-1), ['state', false, false]);
  assert.equal(run.alerts[0][0], 'Coin saved');
  assert.equal(run.subscribed, false);
  assert.equal(JSON.parse(f.shared.get('v1ce_widget_coin_design_v2')).displayName, 'saved coin');
  assert.deepEqual(f.render().profile, updated);
});

function widgetState(f) {
  return {
    published: f.published,
    shared: [...f.shared],
    pngs: [...f.pngs],
    stored: f.storage.get('v1ce_widget_profile_v1'),
  };
}

for (const photoField of ['avatar_url', 'coin_photo']) {
  test('preview SIGNED_OUT during a slow ' + photoField + ' blocks widget publication', async () => {
    const f = fixture({ preview: true });
    f.render();
    const auth = f.render();
    await flush();
    const before = widgetState(f);
    const run = settingsSave(f, auth);
    const save = run.save();
    await run.requestStarted.promise;
    const url = 'https://example.test/photo';
    const updated = { ...profile('alice', 'stale save'), [photoField]: url };
    run.response.resolve({ data: updated, error: null });
    await flush();
    assert.equal(f.pendingPhotos.length, 1);
    const [photo] = f.pendingPhotos;
    assert.equal(photo.url, url);

    f.emit('SIGNED_OUT', null);
    run.emit('SIGNED_OUT', null);
    photo.resolve('stale-photo.img');
    await save;

    assert.deepEqual(widgetState(f), before);
    assert.deepEqual(run.effects, [
      ['state', false, true], ['snapshot', updated], ['state', false, false],
    ]);
    assert.deepEqual(run.alerts, []);
    assert.equal(run.subscribed, false);
  });
}

test('a different session ID blocks a pending snapshot for the same user and token', async () => {
  const original = { ...session('alice'), session_id: 'original' };
  const replacement = { ...original, session_id: 'replacement' };
  const f = fixture({ preview: true, startSession: original });
  f.render();
  const run = settingsSave(f, f.render());
  await flush();
  const before = widgetState(f);
  const save = run.save();
  await run.requestStarted.promise;
  const updated = { ...profile('alice', 'stale save'), avatar_url: 'https://example.test/avatar' };
  run.response.resolve({ data: updated, error: null });
  await flush();
  assert.equal(f.pendingPhotos.length, 1);

  f.emit('SIGNED_IN', replacement);
  run.emit('SIGNED_IN', replacement);
  f.pendingPhotos[0].resolve('stale-avatar.img');
  await save;

  assert.deepEqual(widgetState(f), before);
  assert.deepEqual(run.effects, [
    ['state', false, true], ['snapshot', updated], ['state', false, false],
  ]);
  assert.deepEqual(run.alerts, []);
  assert.equal(run.subscribed, false);
});
