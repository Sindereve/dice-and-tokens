const assert = require('node:assert/strict');
const { test } = require('node:test');
const { ESLint } = require('eslint');

const eslint = new ESLint();
const filePath = 'src/features/connection/ui/Diagnostics.tsx';

for (const code of [
  "import type { User } from '@/entities/user';",
  "import { Button } from '@/shared/ui';",
  "import { checkConnection } from '../api/check';",
]) {
  test(`allows ${code}`, async () => {
    const [result] = await eslint.lintText(code, { filePath });
    assert.equal(result.fatalErrorCount, 0);
    assert.ok(!result.messages.some((message) => message.ruleId === 'fami/layer-imports'));
  });
}

for (const code of [
  "import { HomeScreen } from '@/screens/home';",
  "import type { User } from '@/features/profile';",
  "import { Button } from '../../../shared/ui/Button';",
  "import { Button } from '@/shared/ui/Button';",
  "export * from '@/app';",
  "export { HomeScreen } from '../../../screens/home';",
  "import('@/widgets/card');",
  "require('@/providers');",
  "import { Diagnostics } from '..';",
  "type T = import('@/features/profile').User;",
]) {
  test(`blocks ${code}`, async () => {
    const [result] = await eslint.lintText(code, { filePath });
    assert.ok(result.messages.some((message) => message.ruleId === 'fami/layer-imports'));
  });
}

for (const [code, rule] of [
  ['const input: any = null;', '@typescript-eslint/no-explicit-any'],
  ["import { client } from '@/shared/api';", 'no-restricted-imports'],
  ["fetch('/health');", 'no-restricted-syntax'],
  ['const view = <Text>Hello</Text>;', 'no-restricted-syntax'],
  ["const style = { color: '#fff' };", 'no-restricted-syntax'],
  ['const style = { gap: 12 };', 'no-restricted-syntax'],
  ['const style = { fontSize: 16 };', 'no-restricted-syntax'],
]) {
  test(`enforces UI standards for ${code}`, async () => {
    const [result] = await eslint.lintText(code, { filePath });
    assert.ok(result.messages.some((message) => message.ruleId === rule));
  });
}
