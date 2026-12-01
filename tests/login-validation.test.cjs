const assert = require('node:assert/strict');
const test = require('node:test');

const { createSourceLoader } = require('./helpers/loadSource.cjs');

function harness() {
  const account = { id: 'ana', name: 'Ana', email: 'ana@example.com', salt: 'salt', passwordHash: 'salt:secret' };
  let reads = 0;
  const load = createSourceLoader({
    '@react-native-async-storage/async-storage': {
      async getItem() { reads++; return JSON.stringify([account]); },
    },
    'expo-crypto': { CryptoDigestAlgorithm: { SHA256: 'SHA256' }, async digestStringAsync(_, value) { return value; } },
    'react-native': { Platform: { OS: 'web' } },
  });
  return { ...load('utils/auth'), ...load('storage/accounts'), get reads() { return reads; } };
}

test('informa ambos campos vacíos y permite corregirlos por separado', () => {
  const { validateLoginFields, validateLogin } = harness();
  assert.deepEqual(Object.keys(validateLoginFields({ email: '', password: '' })), ['email', 'password']);
  assert.deepEqual(Object.keys(validateLoginFields({ email: 'ana@example.com', password: '' })), ['password']);
  assert.deepEqual(Object.keys(validateLoginFields({ email: 'correo-incompleto', password: 'secret' })), ['email']);
  assert.deepEqual(validateLoginFields({ email: ' ANA@EXAMPLE.COM ', password: 'secret' }), {});
  assert.equal(validateLogin({ email: 'ana@example.com', password: 'secret' }), null);
});

test('los errores de formato identifican su campo antes de consultar las cuentas', async () => {
  const h = harness();
  await assert.rejects(h.signInWithPassword({ email: 'correo-incompleto', password: 'secret' }), (error) => {
    assert.ok(error instanceof h.AuthError);
    assert.deepEqual(error.fields, ['email']);
    return true;
  });
  await assert.rejects(h.signInWithPassword({ email: 'ana@example.com', password: '' }), (error) => {
    assert.deepEqual(error.fields, ['password']);
    return true;
  });
  assert.equal(h.reads, 0);
});

test('las credenciales incorrectas se asocian a ambos campos y las válidas permiten ingresar', async () => {
  const h = harness();
  for (const input of [{ email: 'ana@example.com', password: 'incorrecta' }, { email: 'otra@example.com', password: 'secret' }]) {
    await assert.rejects(h.signInWithPassword(input), (error) => {
      assert.deepEqual(error.fields, ['email', 'password']);
      assert.equal(error.message, 'El email o la contraseña no son correctos.');
      return true;
    });
  }
  assert.deepEqual(await h.signInWithPassword({ email: 'ANA@example.com', password: 'secret' }), {
    id: 'ana', name: 'Ana', email: 'ana@example.com',
  });
});
