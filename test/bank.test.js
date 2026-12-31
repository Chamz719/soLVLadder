import test from 'node:test';
import assert from 'node:assert/strict';
import { readSheet, toSources } from '../server/bank.js';
import { pickSet } from '../server/problems.js';
import { createApp } from '../server/app.js';
import { openDb } from '../server/db.js';

const HEAD = 'id,topic,type,rating,problem,answer,solution\n';
const problem = (code, extra = {}) => ({ code, topic: 'Geometry', type: code, rating: 2500, text: `Problem ${code}`, answer: '2√5', solution: `Because ${code}.`, ...extra });

test('a sheet is read with quotes, commas, line breaks and symbols', () => {
  const { problems, errors } = readSheet(`\uFEFF${HEAD.replace(/\n/, '\r\n')}A1,algebra,,900,"If x = 1,000 and\r\ny = ""2"", find √x²",3/4,Easy.\r\n,,,,,,\r\n`);
  assert.deepEqual(errors, []);
  assert.deepEqual(problems, [{ code: 'A1', topic: 'Algebra', type: 'A1', rating: 900, text: 'If x = 1,000 and\ny = "2", find √x²', answer: '3/4', solution: 'Easy.' }]);
});

test('mistakes in a sheet are reported by line', () => {
  const { errors } = readSheet(`${HEAD}A1,Algebra,t,900,One,4-Mar,s\nA1,Cooking,,9.5,Two,1,s\nA3,Geometry,t,900,One,1,\nA4,Algebra,,900,1,000,1,s\n`);
  for (const want of [/Line 2 \(A1\).*4-Mar.*plain text/, /Line 3.*Cooking/, /Line 3.*9\.5/, /Line 3.*already used on line 2/, /Line 4.*solution is empty/, /Line 4.*same problem as line 2/, /Line 4.*two topics/, /Line 5.*more cells/]) {
    assert.ok(errors.some((e) => want.test(e)), `${want} in\n${errors.join('\n')}`);
  }
  assert.match(readSheet('id,topic\n').errors[0], /Missing: rating, problem, answer, solution/);
  assert.match(readSheet(`${HEAD}A1,"oops`).errors[0], /never closed/);
  assert.equal(readSheet(HEAD).errors.length, 1);
});

test('importing again updates, adds and removes', () => {
  const db = openDb(':memory:');
  assert.deepEqual(db.saveSet('s', [problem('a'), problem('b')]), { added: 2, updated: 0, removed: 0 });
  db.saveSet('other', [problem('a')]);
  assert.deepEqual(db.saveSet('s', [problem('b', { text: 'New' }), problem('c')]), { added: 1, updated: 1, removed: 1 });
  assert.deepEqual(db.problemSources().map((s) => s.make().text).sort(), ['New', 'Problem a', 'Problem c']);
  db.close();
});

test('two problems of one type never share a match', () => {
  const rows = Array.from({ length: 40 }, (_, i) => ({ ...problem(`p${i}`), id: i + 1, set_name: 's', type: i % 2 ? 'odd' : 'even' }));
  let used = 0;
  for (let i = 0; i < 200; i++) {
    const own = pickSet(2500, 5, toSources(rows)).filter((p) => p.problemId);
    used += own.length;
    assert.equal(new Set(own.map((p) => p.problemId % 2)).size, own.length);
  }
  assert.ok(used > 100);
});

test('players do not get an imported problem twice', async () => {
  const db = openDb(':memory:');
  const ann = await db.createUser('ann', 'password1'), bob = await db.createUser('bob', 'password1');
  db.saveSet('s', [problem('a'), problem('b')]);
  const [first] = db.problemSources().map((s) => s.make());
  db.markSeen([ann], [first, { text: 'from a template' }, { problemId: 999 }]);
  assert.equal(db.problemSources([ann, bob]).length, 1);
  assert.equal(db.problemSources([bob]).length, 2);
  db.close();
});

test('solo practice keeps the answer on the server until the end', async (t) => {
  const app = createApp({ dbFile: ':memory:' });
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  t.after(() => app.close());
  app.db.saveSet('s', ['a', 'b', 'c'].map((c) => problem(c)));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  const post = async (path, body) => {
    const res = await fetch(`${base}/api/solo/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, data: await res.json() };
  };
  const { data: p } = await post('next', { topic: 'Geometry', target: 2500 });
  assert.deepEqual(Object.keys(p).sort(), ['id', 'rating', 'text', 'token', 'topic']);
  assert.match(p.text, /^Problem [abc]$/);
  assert.deepEqual((await post('check', { token: p.token, value: '4.47' })).data, { result: 'wrong' });
  assert.deepEqual((await post('check', { token: p.token, value: '?' })).data, { result: 'unreadable' });
  const done = (await post('check', { token: p.token, value: '2sqrt(5)' })).data;
  assert.deepEqual([done.result, done.answer], ['correct', '2√5']);
  assert.equal((await post('check', { token: p.token, value: '2sqrt(5)' })).status, 410);
  const { data: q } = await post('next', { topic: 7, target: 'x', avoid: 'x' });
  assert.equal((await post('check', { token: q.token, giveUp: true })).data.result, 'shown');
  assert.equal((await fetch(`${base}/problems.js`)).status, 404);
});
