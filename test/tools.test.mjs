import assert from 'node:assert/strict';
import test from 'node:test';
import { callTool, redact, TOOLS } from '../lib/tools.mjs';
import data from '../public/data.json' with { type: 'json' };
import { toolLabels, WORDS } from '../public/words.js';

test('instalments always add up to what the student owes, for every programme and scholarship', () => {
  for (const { id, semesterFee } of data.programmes) {
    for (let instalments = 1; instalments <= 4; instalments += 1) {
      for (let scholarshipPercent = 0; scholarshipPercent <= 100; scholarshipPercent += 1) {
        const plan = callTool('fee_plan', { programme: id, instalments, scholarshipPercent });
        const sum = plan.payments.reduce((total, payment) => total + payment.amount, 0);
        assert.equal(sum, plan.studentPays);
        assert.equal(plan.studentPays + plan.sponsorPays, semesterFee);
      }
    }
  }
});

test('a fee that does not divide evenly puts the extra shillings first', () => {
  const plan = callTool('fee_plan', { programme: 'BIT', instalments: 3 });
  assert.deepEqual(plan.payments.map((payment) => payment.amount), [22667, 22667, 22666]);
});

test('a value outside the list is an error that names the right values, so the model can correct itself', () => {
  assert.match(callTool('fee_plan', { programme: 'LAW' }).error, /BBA, BIT/);
  assert.match(callTool('fee_plan', { programme: 'BIT', instalments: 9 }).error, /1 to 4/);
  assert.match(callTool('find_policy', {}).error, /missing_marks/);
  assert.match(callTool('toString', {}).error, /Unknown tool/);
});

test('phone numbers, IDs and emails stay out of a hand-off report, in Latin and Arabic digits', () => {
  assert.equal(redact('Call +254 700 000 000 or a.b@mail.com'), 'Call [number removed] or [email removed]');
  assert.equal(redact('رقمي ٠٧٠٠٠٠٠٠٠٠'), 'رقمي [number removed]');
  assert.equal(redact('Paid on 2027-01-15 and 15/01/2027'), 'Paid on 2027-01-15 and 15/01/2027');
  assert.equal(redact('Unit 101, semester 2'), 'Unit 101, semester 2');
});

test('the same problem gets the same reference, and the report says it was not sent', () => {
  const args = { office: 'Finance Office', problem: 'Payment of 0700000000 missing', expected: 'Balance goes down', stepsTried: ['Waited 2 days'] };
  const first = callTool('prepare_handoff', args);
  assert.equal(first.reference, callTool('prepare_handoff', args).reference);
  assert.equal(first.sent, false);
  assert.doesNotMatch(first.report, /0700000000/);
});

test('every language has every word and a label for every tool', () => {
  const keys = Object.keys(WORDS.en).sort();
  for (const [code, words] of Object.entries(WORDS)) {
    assert.deepEqual(Object.keys(words).sort(), keys, code);
    assert.equal(words.suggestions.length, 3, code);
    assert.equal(words.events.length, data.dates.length, code);
    assert.ok(TOOLS.every((tool) => toolLabels(words)[tool.name]), code);
  }
});
