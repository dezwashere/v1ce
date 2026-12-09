const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const element = (type, props) => ({ type, props });
const noop = () => {};
const flush = () => new Promise(resolve => setImmediate(resolve));

function evaluate(file, imports, math = Math) {
  const source = readFileSync(path.join(root, file), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', 'Math', outputText)(name => {
    assert.ok(Object.hasOwn(imports, name), 'Missing mock for ' + name);
    return imports[name];
  }, module, module.exports, math);
  return module.exports;
}

// Render route functions as JSX trees. Native controls and navigation are mocked.
function screen(route, imports, math) {
  const state = [];
  const effects = [];
  let cursor = 0;
  let mounted = false;
  const Component = evaluate('app/(tabs)/' + route + '.tsx', {
    'react/jsx-runtime': { jsx: element, jsxs: element, Fragment: 'Fragment' },
    react: {
      useState(initial) {
        const index = cursor++;
        if (index === state.length) state.push(initial);
        return [state[index], value => { state[index] = value; }];
      },
      useEffect(effect) { if (!mounted) effects.push(effect); },
      useMemo: calculate => calculate(),
      useRef: value => ({ current: value }),
    },
    'react-native': {
      Alert: { alert: (title, message) => assert.fail(title + ': ' + message) },
      Animated: {
        Value: class { setValue() {} interpolate() { return 0; } },
        View: 'Animated.View',
        timing: noop,
        sequence: () => ({ start: noop }),
      },
      Easing: {},
      Platform: { OS: 'ios' },
      StyleSheet: { create: styles => styles },
      ...Object.fromEntries(['KeyboardAvoidingView', 'ScrollView', 'Text', 'TextInput', 'TouchableOpacity', 'View']
        .map(name => [name, name])),
    },
    'expo-router': { useRouter: () => ({}) },
    '@/hooks/useColors': { useColors: () => ({}) },
    '@/constants/typography': { fonts: {} },
    '@/lib/i18n': { useTranslation: () => ({ t: key => key }) },
    ...imports,
  }, math).default;
  return () => {
    cursor = 0;
    const tree = Component();
    mounted = true;
    effects.splice(0).forEach(effect => effect());
    return tree;
  };
}

function* elements(tree) {
  if (Array.isArray(tree)) {
    for (const child of tree) yield* elements(child);
  } else if (tree?.props) {
    yield tree;
    yield* elements(tree.props.children);
  }
}

const textContent = tree => Array.isArray(tree)
  ? tree.map(textContent).join('')
  : tree?.props ? textContent(tree.props.children) : String(tree ?? '');

function control(tree, label) {
  const target = [...elements(tree)].find(({ props }) =>
    props.onPress && (props.accessibilityLabel === label || textContent(props.children) === label));
  assert.ok(target, 'Missing control: ' + label);
  return target.props;
}

function friendsScreen(preview) {
  const calls = [];
  const user = { id: 'signed-in-user' };
  const render = screen('friends', {
    '@react-native-async-storage/async-storage': { getItem: async () => null },
    '@expo/vector-icons': { Feather: 'Feather' },
    '@/context/AuthContext': { useAuth: () => ({ user }) },
    '@/lib/loungePreviewData': { LOUNGE_PREVIEW_ENABLED: preview },
    '@/lib/supabase': {
      TABLES: { BlockedUser: 'blocked-users' },
      supabase: {
        async rpc(name) { calls.push(['rpc', name]); return { data: [] }; },
        from(table) {
          calls.push(['from', table]);
          return {
            select: columns => ({
              async eq(column, value) {
                calls.push(['select', columns, column, value]);
                return { data: [] };
              },
            }),
          };
        },
      },
    },
    '@/components/lounge/FriendAvatar': 'FriendAvatar',
    '@/components/lounge/CoinPreview': 'CoinPreview',
    '@/lib/widgetCache': {},
  });
  return { render, calls };
}

test('FL-01 preview mounts and runs code and email invite walkthroughs without backend calls', async () => {
  const { render, calls } = friendsScreen(true);
  let tree = render();
  await flush();
  assert.deepEqual(calls, []);
  for (const platform of ['iPhone', 'Android']) {
    control(tree, platform).onPress();
    control(render(), 'PREVIEW FRIEND’S VIEW').onPress();
    assert.ok(textContent(render()).includes('FRIEND’S VIEW · ' + platform.toUpperCase()));
    control(render(), 'ACCEPT IN PREVIEW').onPress();
    assert.ok(textContent(render()).includes('PREVIEW COMPLETE'));
    control(render(), 'START AGAIN').onPress();
    tree = render();
  }
  [...elements(tree)].find(node => node.type === 'TextInput').props.onChangeText('friend@example.invalid');
  control(render(), 'Preview email request locally').onPress();
  control(render(), 'ACCEPT IN PREVIEW').onPress();
  assert.ok(textContent(render()).includes('PREVIEW COMPLETE'));
  await flush();
  assert.deepEqual(calls, []);
});

test('FL-01 signed-in live mount reads connections and blocked users', async () => {
  const { render, calls } = friendsScreen(false);
  render();
  await flush();
  assert.deepEqual(calls, [
    ['rpc', 'get_my_friend_connections'],
    ['from', 'blocked-users'],
    ['select', '*', 'blocker_id', 'signed-in-user'],
  ]);
});

function contrast(a, b) {
  const luminance = hex => [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
    const channel = parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255;
    return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  }, 0);
  const levels = [luminance(a), luminance(b)];
  return (Math.max(...levels) + 0.05) / (Math.min(...levels) + 0.05);
}

test('CO-07 randomize uses explicit contrast for all 40 exhausted draws and keeps a qualifying candidate', async () => {
  const coinFonts = evaluate('constants/coinFonts.ts', {});
  const coin = evaluate('constants/coin.ts', { './coinFonts': coinFonts });
  const profile = Object.freeze({ id: 'profile', display_name: 'Test profile' });
  let draws = [];
  const math = Object.create(Math);
  math.random = () => {
    assert.ok(draws.length, 'Unexpected random draw');
    return draws.shift();
  };
  const render = screen('settings', {
    '@/context/AuthContext': { useAuth: () => ({
      profile,
      captureProfileIdentity: () => assert.fail('Randomize must leave the draft unsaved'),
      setProfile: () => assert.fail('Randomize must leave the draft unsaved'),
    }) },
    '@/context/ThemeContext': { useTheme: () => ({}) },
    '@/context/PremiumContext': { usePremium: () => ({ isPremium: false }) },
    '@/lib/supabase': {},
    '@/constants/app': { daysSince: () => 0 },
    '@/constants/coin': coin,
    '@/constants/coinFonts': coinFonts,
    '@/lib/widgetCache': {},
    '@/lib/rotatingTextPrefs': { DEFAULT_ROTATING_PREFS: {}, loadRotatingTextPrefs: async () => ({}) },
    '@/components/coin/SobrietyCoin': 'SobrietyCoin',
    '@/components/coin/CoinBackDecoration': { COIN_BACK_ICONS: ['none'] },
    '@/components/customize/ShapePicker': 'ShapePicker',
    '@/components/customize/ColorPicker': 'ColorPicker',
    '@/components/customize/NumberStylePicker': 'NumberStylePicker',
    '@/components/settings/RotatingTextSettings': 'RotatingTextSettings',
  }, math);
  render();
  await flush();
  const randomize = (face, candidates) => {
    draws = [0, ...face, 0, ...face, ...candidates.flat(), 0];
    control(render(), 'settings.randomize').onPress();
    assert.deepEqual(draws, []);
    return [...elements(render())].find(node => node.type === 'SobrietyCoin').props;
  };
  const faces = new Set();
  for (let hue = 0; hue < 8; hue++) {
    for (let shade = 0; shade < 5; shade++) {
      const face = [(hue + 0.5) / 8, (shade + 0.5) / 5];
      const { color, numberColor } = randomize(face, Array(20).fill(face));
      faces.add(color);
      assert.match(numberColor, /^#(?:000000|FFFFFF)$/);
      assert.ok(contrast(color, numberColor) >= 4.5, color + ' with ' + numberColor);
      if (hue === 7 && shade === 4) {
        assert.equal(color, '#F8A0CC');
        assert.equal(numberColor, '#000000');
      }
    }
  }
  assert.equal(faces.size, 40);
  const { color, numberColor } = randomize([0.999, 0.999], [[0, 0]]);
  assert.equal(numberColor, '#93100B');
  assert.ok(contrast(color, numberColor) >= 4.5);
});

test('AP-08 editing clears a submitted answer and both submit paths and reset still work', () => {
  const render = screen('magic-egg', { 'react-native-svg': { default: 'Svg', Path: 'Path', __esModule: true } });
  const input = () => [...elements(render())].find(node => node.type === 'TextInput').props;
  const answer = () => textContent(control(render(), 'Ask the Magic Egg').children);
  assert.equal(answer(), 'SLEEP ON IT.');
  input().onChangeText('A');
  input().onSubmitEditing();
  assert.equal(answer(), 'NOT YET.');
  input().onChangeText('B');
  assert.equal(answer(), 'ASK ME');
  assert.ok(textContent(render()).includes('TAP THE EGG'));
  control(render(), 'Ask the Magic Egg').onPress();
  assert.equal(answer(), 'TRUST YOUR GUT.');
  assert.ok(textContent(render()).includes('THE EGG HAS SPOKEN'));
  control(render(), 'ASK ANOTHER').onPress();
  assert.equal(input().value, '');
  assert.equal(answer(), 'ASK ME');
});
