import assert from 'node:assert/strict';
import { test } from 'node:test';
import { remember } from '../src/lib/discord/cache.ts';

type Cache = { remember: typeof remember };
/** Another running copy of the site: the same code with a memory of its own. */
const anotherCopy = (n: number): Promise<Cache> => import(`../src/lib/discord/cache.ts?copy=${n}`);
const turnedAway = async () => { throw new Error('429'); };
const shared = { shared: true };

test('a copy that Discord turns away uses what another copy was given', async () => {
  const [one, two] = [await anotherCopy(1), await anotherCopy(2)];
  assert.deepEqual(await one.remember('posts', 60, async () => ['a', 'b'], shared), ['a', 'b']);
  await new Promise((done) => setTimeout(done, 20));
  assert.deepEqual(await two.remember('posts', 60, turnedAway, shared), ['a', 'b']);
});

test('what is not marked as shared stays with the copy that asked', async () => {
  const [three, four] = [await anotherCopy(3), await anotherCopy(4)];
  await three.remember('people', 60, async () => ['somebody']);
  await new Promise((done) => setTimeout(done, 20));
  await assert.rejects(four.remember('people', 60, turnedAway));
  await assert.rejects(four.remember('people-2', 60, turnedAway, shared), /429/);
});

test('a good answer is used again, and a newer one replaces it everywhere', async () => {
  const [five, six] = [await anotherCopy(5), await anotherCopy(6)];
  let asked = 0;
  const load = async () => ++asked;
  assert.equal(await five.remember('count', 60, load, shared), 1);
  assert.equal(await five.remember('count', 60, load, shared), 1);
  assert.equal(await five.remember('count', 0, load, shared), 2);
  await new Promise((done) => setTimeout(done, 20));
  assert.equal(await six.remember('count', 60, turnedAway, shared), 2);
});
