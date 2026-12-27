// The help desk's five read-only tools. Sums and dates are worked out here, in code, so the model never does
// arithmetic about a student's money: it reads the result and explains it in the student's language.

import { createHash } from 'node:crypto';
import data from '../public/data.json' with { type: 'json' };

const unique = (values) => [...new Set(values)].sort();
const IDS = data.programmes.map((programme) => programme.id);
const FACULTIES = unique(data.programmes.map((programme) => programme.faculty));
const LEVELS = unique(data.programmes.map((programme) => programme.level));
const DATE_TOPICS = unique(data.dates.map((entry) => entry.topic));
const POLICY_TOPICS = data.policies.map((policy) => policy.topic);
const OFFICES = unique(data.policies.map((policy) => policy.office));
const MAX_INSTALMENTS = data.semester.instalmentDates.length;
const MAX_TEXT = 600;

const readOnly = { readOnlyHint: true };
const oneOf = (values, description) => ({ type: 'string', enum: values, description });
const text = (description) => ({ type: 'string', maxLength: MAX_TEXT, description });

export const TOOLS = [
  {
    name: 'search_programmes',
    description: 'List study programmes with entry requirements, length and semester fee. No arguments lists them all.',
    inputSchema: {
      type: 'object',
      properties: { faculty: oneOf(FACULTIES, 'Only this faculty.'), level: oneOf(LEVELS, 'Only this level.') },
    },
    annotations: readOnly,
  },
  {
    name: 'fee_plan',
    description: 'Work out what a student pays this semester, instalment by instalment with due dates. '
      + 'Always use it for amounts. Never add, divide or estimate fees yourself.',
    inputSchema: {
      type: 'object',
      properties: {
        programme: oneOf(IDS, 'The programme id from search_programmes.'),
        instalments: { type: 'integer', minimum: 1, maximum: MAX_INSTALMENTS, description: 'Number of payments. Default 1.' },
        scholarshipPercent: { type: 'integer', minimum: 0, maximum: 100, description: 'Percent of the fee a sponsor covers. Default 0.' },
      },
      required: ['programme'],
    },
    annotations: readOnly,
  },
  {
    name: 'key_dates',
    description: 'Dates of this semester: registration, classes, fees and exams. No topic lists them all.',
    inputSchema: { type: 'object', properties: { topic: oneOf(DATE_TOPICS, 'Only this topic.') } },
    annotations: readOnly,
  },
  {
    name: 'find_policy',
    description: 'The official steps for a student problem and the office that handles it.',
    inputSchema: { type: 'object', properties: { topic: oneOf(POLICY_TOPICS, 'The problem.') }, required: ['topic'] },
    annotations: readOnly,
  },
  {
    name: 'prepare_handoff',
    description: 'Write a report the student can take to an office when the desk cannot solve the problem. It is NOT '
      + 'sent or stored anywhere, so tell the student to deliver it. Write the fields in English for the staff.',
    inputSchema: {
      type: 'object',
      properties: {
        office: oneOf(OFFICES, 'The office that handles it, from find_policy.'),
        problem: text('What is wrong, in one or two sentences.'),
        expected: text('What the student expected to happen.'),
        stepsTried: { type: 'array', maxItems: 8, items: text('One step.'), description: 'What the student already did, in order.' },
      },
      required: ['office', 'problem', 'expected'],
    },
    annotations: readOnly,
  },
];

const fail = (error) => ({ error });
const unknown = (name, value, allowed) => fail(`${name} must be one of ${allowed.join(', ')}. It was ${JSON.stringify(value)}.`);

// A date such as 2027-01-15 or 15/01/2027, which a report needs and which names nobody.
const DATE = /^(?:\d{4}-\d{2}-\d{2}|\d{1,2}[/.-]\d{1,2}[/.-]\d{4})$/;

// Emails and any run of six or more digits (phone, ID, account or admission numbers) stay out of the report, so a
// student can paste it into an email or a group without giving them away.
export function redact(value) {
  return value
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email removed]')
    .replace(/\+?\p{Nd}(?:[ \-/.]?\p{Nd}){5,}/gu, (run) => (DATE.test(run) ? run : '[number removed]'));
}

function searchProgrammes({ faculty, level }) {
  if (faculty !== undefined && !FACULTIES.includes(faculty)) {
    return unknown('faculty', faculty, FACULTIES);
  }
  if (level !== undefined && !LEVELS.includes(level)) {
    return unknown('level', level, LEVELS);
  }
  return {
    currency: data.currency,
    programmes: data.programmes.filter((item) => (!faculty || item.faculty === faculty) && (!level || item.level === level)),
  };
}

// Whole shillings only. The first payments share the remainder, so the instalments always add up to the total.
function feePlan({ programme, instalments = 1, scholarshipPercent = 0 }) {
  const found = data.programmes.find((item) => item.id === programme);
  if (!found) {
    return unknown('programme', programme, IDS);
  }
  if (!Number.isInteger(instalments) || instalments < 1 || instalments > MAX_INSTALMENTS) {
    return fail(`instalments must be a whole number from 1 to ${MAX_INSTALMENTS}.`);
  }
  if (!Number.isInteger(scholarshipPercent) || scholarshipPercent < 0 || scholarshipPercent > 100) {
    return fail('scholarshipPercent must be a whole number from 0 to 100.');
  }
  const sponsorPays = Math.round((found.semesterFee * scholarshipPercent) / 100);
  const studentPays = found.semesterFee - sponsorPays;
  const base = Math.floor(studentPays / instalments);
  const extra = studentPays - base * instalments;
  return {
    programme: found.name,
    semester: data.semester.name,
    currency: data.currency,
    semesterFee: found.semesterFee,
    sponsorPays,
    studentPays,
    payments: studentPays === 0 ? [] : data.semester.instalmentDates.slice(0, instalments)
      .map((due, index) => ({ due, amount: base + (index < extra ? 1 : 0) })),
  };
}

function keyDates({ topic }) {
  if (topic !== undefined && !DATE_TOPICS.includes(topic)) {
    return unknown('topic', topic, DATE_TOPICS);
  }
  return { semester: data.semester.name, dates: data.dates.filter((entry) => !topic || entry.topic === topic) };
}

function findPolicy({ topic }) {
  return data.policies.find((policy) => policy.topic === topic) ?? unknown('topic', topic, POLICY_TOPICS);
}

// The reference is a hash of the report, so the same problem gets the same reference and nothing needs storing.
function prepareHandoff({ office, problem, expected, stepsTried = [] }) {
  if (!OFFICES.includes(office)) {
    return unknown('office', office, OFFICES);
  }
  const isText = (value) => typeof value === 'string' && value.trim() !== '' && value.length <= MAX_TEXT;
  if (!isText(problem) || !isText(expected)) {
    return fail(`problem and expected must each be text of 1 to ${MAX_TEXT} characters.`);
  }
  if (!Array.isArray(stepsTried) || stepsTried.length > 8 || !stepsTried.every(isText)) {
    return fail('stepsTried must be a list of at most 8 short texts.');
  }
  const steps = stepsTried.length ? stepsTried.map((step, index) => `${index + 1}. ${redact(step.trim())}`) : ['None yet.'];
  const body = [`To: ${office}`, `Problem: ${redact(problem.trim())}`, `Expected: ${redact(expected.trim())}`, 'Already tried:', ...steps].join('\n');
  const reference = `AD-${createHash('sha256').update(body).digest('hex').slice(0, 6).toUpperCase()}`;
  return { reference, report: `Reference: ${reference}\n${body}`, sent: false };
}

const HANDLERS = {
  search_programmes: searchProgrammes,
  fee_plan: feePlan,
  key_dates: keyDates,
  find_policy: findPolicy,
  prepare_handoff: prepareHandoff,
};

export function callTool(name, args) {
  return Object.hasOwn(HANDLERS, name) ? HANDLERS[name](args ?? {}) : fail(`Unknown tool ${name}.`);
}
