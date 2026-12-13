import type {
  ProfileAnswers,
  ProfileQuestion,
  Question,
  QuestionOption,
} from '../types';

const notSure: QuestionOption = { label: 'Not sure', rating: 'gap' };

function scored(
  question: Omit<Question, 'options'> & { options: QuestionOption[] },
): Question {
  return {
    ...question,
    options: [...question.options, notSure],
  };
}

function showsInsurance(profile: ProfileAnswers): boolean {
  return (
    profile.P2 === 'Insurance or guarantee only' || profile.P2 === 'Both'
  );
}

function showsAuditor(profile: ProfileAnswers): boolean {
  return profile.P3 === 'Yes' || profile.P3 === 'Not sure';
}

const HANDBOOK_LINKS: readonly { prefix: string; url: string }[] = [
  {
    prefix: 'SUP 16.14A',
    url: 'https://handbook.fca.org.uk/handbook/sup16/sup16s14a',
  },
  {
    prefix: 'SUP 3A',
    url: 'https://handbook.fca.org.uk/handbook/sup3a',
  },
  {
    prefix: 'CASS 10A',
    url: 'https://handbook.fca.org.uk/handbook/cass10a',
  },
  {
    prefix: 'CASS 15',
    url: 'https://handbook.fca.org.uk/handbook/cass15',
  },
];

export function ruleUrl(ruleRef: string): string {
  const match = HANDBOOK_LINKS.find((entry) =>
    ruleRef.startsWith(entry.prefix),
  );
  if (!match) {
    throw new Error(`No handbook page for ${ruleRef}`);
  }
  return match.url;
}

export const profileQuestions: readonly ProfileQuestion[] = [
  {
    id: 'P1',
    text: 'What type of firm are you?',
    options: [
      'Authorised payment institution',
      'E-money institution',
      'Small PI or small EMI that opts in to safeguarding',
      'Credit union issuing e-money',
      'Other or not sure',
    ],
  },
  {
    id: 'P2',
    text: 'How do you safeguard?',
    options: ['Segregation only', 'Insurance or guarantee only', 'Both'],
  },
  {
    id: 'P3',
    text: 'Have you had to safeguard more than £100,000 at any time in the last 53 weeks?',
    options: ['Yes', 'No', 'Not sure'],
  },
  {
    id: 'P4',
    text: 'What do you mainly reconcile with?',
    options: [
      'Spreadsheets',
      'Reconciliation software',
      'A mix',
      'Not sure',
    ],
  },
];

export const questions: readonly Question[] = [
  scored({
    id: 'A1',
    area: 'Governance',
    text: 'Is one named director or senior manager responsible for safeguarding oversight?',
    options: [
      { label: 'One named individual, documented', rating: 'met' },
      { label: 'Shared across several people', rating: 'partial' },
      { label: 'No one formally assigned', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.2.4R'],
    findingText:
      'Safeguarding oversight is not assigned to one named director or senior manager.',
    nextStep:
      'Name one director or senior manager in your records as responsible for safeguarding oversight.',
  }),
  scored({
    id: 'A2',
    area: 'Governance',
    text: 'How often does the governing body receive a safeguarding report?',
    options: [
      {
        label: 'At least annually, plus whenever issues arise',
        rating: 'met',
      },
      { label: 'Only when issues arise', rating: 'partial' },
      { label: 'Never', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.2.4R(2)', 'CASS 10A.1.14R'],
    findingText:
      'The governing body is not receiving a safeguarding report at least annually and when issues arise.',
    nextStep:
      'Give the governing body a safeguarding report at least once a year, and whenever an issue arises.',
  }),
  scored({
    id: 'B1',
    area: 'Policies and records',
    text: 'Do written procedures set out reconciliation frequency and method, discrepancy handling, and review frequency?',
    options: [
      {
        label: 'All three, reviewed in the last 12 months',
        rating: 'met',
      },
      { label: 'Written but incomplete or out of date', rating: 'partial' },
      { label: 'Not documented', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.8.1R', 'CASS 15.8.2G'],
    findingText:
      'Procedures do not set out reconciliation frequency and method, discrepancy handling, and review frequency, or they have not been reviewed in the last 12 months.',
    nextStep:
      'Write those three points into the procedures and review the document at least every 12 months.',
  }),
  scored({
    id: 'B2',
    area: 'Policies and records',
    text: "Can you show each client's safeguarding entitlement on demand?",
    options: [
      { label: 'Yes, from the ledger at any time', rating: 'met' },
      { label: 'Yes, but it takes hours of manual work', rating: 'partial' },
      { label: 'Not reliably', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.8.3R', 'CASS 15.8.8R(1)'],
    findingText:
      "You cannot show each client's safeguarding entitlement from the records on demand.",
    nextStep:
      "Make the ledger able to show each client's entitlement at any time, without hours of manual work.",
  }),
  scored({
    id: 'B3',
    area: 'Policies and records',
    text: 'How do you record funds you cannot yet allocate or identify?',
    options: [
      {
        label:
          'Separate "unallocated" and "unidentified" records, allocated by the next business day',
        rating: 'met',
      },
      { label: 'Recorded, but allocation often takes longer', rating: 'partial' },
      {
        label: 'Held in a suspense account without those labels',
        rating: 'gap',
      },
    ],
    ruleRefs: ['CASS 15.2.5R', 'CASS 15.2.9R'],
    findingText:
      'Funds you cannot yet allocate or identify are not kept in separate unallocated and unidentified records and cleared by the next business day.',
    nextStep:
      'Record unallocated and unidentified funds separately, and allocate them by the next business day.',
  }),
  scored({
    id: 'C1',
    area: 'Internal reconciliation',
    text: 'How often do you perform an internal safeguarding reconciliation?',
    options: [
      { label: 'Every reconciliation day or more', rating: 'met' },
      {
        label: 'Most reconciliation days, with occasional misses',
        rating: 'gap',
      },
      { label: 'Weekly or less', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.8.19R'],
    findingText:
      'The internal safeguarding reconciliation is not done on every reconciliation day.',
    nextStep:
      'Run the internal reconciliation on every reconciliation day, and record any day you miss.',
  }),
  scored({
    id: 'C2',
    area: 'Internal reconciliation',
    text: 'Is there a fixed, documented reconciliation point (time of day)?',
    options: [
      { label: 'Same time every day, recorded in procedures', rating: 'met' },
      { label: 'Usually the same time, not documented', rating: 'partial' },
      { label: 'No set time', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.8.21R', 'CASS 15.8.22R'],
    findingText:
      'There is no fixed reconciliation time of day written into your procedures.',
    nextStep:
      'Choose one time of day, record it in the procedures, and reconcile at that time.',
  }),
  scored({
    id: 'C3',
    area: 'Internal reconciliation',
    text: 'Which figures feed the internal reconciliation?',
    options: [
      { label: 'Internal ledgers and records', rating: 'met' },
      {
        label: 'A mix of internal records and bank statements',
        rating: 'partial',
      },
      { label: 'Mainly bank statements', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.8.15R'],
    findingText:
      'The internal reconciliation is not drawn only from internal ledgers and records.',
    nextStep:
      'Use internal ledgers and records as the source for the internal reconciliation.',
  }),
  scored({
    id: 'C4',
    area: 'Internal reconciliation',
    text: 'Does each reconciliation record the time and date, the actions taken and the outcome?',
    options: [
      { label: 'Yes, every time, with sign-off', rating: 'met' },
      { label: 'Outcome only', rating: 'partial' },
      { label: 'Not consistently', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.8.9R'],
    findingText:
      'Reconciliation records do not always show the time and date, the actions taken and the outcome.',
    nextStep:
      'Record the time and date, the actions taken, the outcome and a sign-off for every reconciliation.',
  }),
  scored({
    id: 'D1',
    area: 'External reconciliation',
    text: 'How often do you reconcile against bank, account and custodian statements?',
    options: [
      { label: 'Every reconciliation day', rating: 'met' },
      { label: 'Weekly', rating: 'gap' },
      { label: 'Monthly or less', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.8.42R'],
    findingText:
      'Bank, account and custodian statements are not reconciled every reconciliation day.',
    nextStep: 'Reconcile those statements on every reconciliation day.',
  }),
  scored({
    id: 'D2',
    area: 'External reconciliation',
    text: 'What does the external reconciliation cover?',
    options: [
      {
        label:
          'Every safeguarding account, currency by currency, and any custodian holdings',
        rating: 'met',
      },
      { label: 'Main accounts only', rating: 'partial' },
      { label: 'Totals only, not by currency', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.8.39R', 'CASS 15.8.47R'],
    findingText:
      'The external reconciliation does not cover every safeguarding account, each currency, and any custodian holdings.',
    nextStep:
      'Reconcile every safeguarding account, currency by currency, including any custodian holdings.',
  }),
  scored({
    id: 'E1',
    area: 'Discrepancies and notifications',
    text: 'When the internal reconciliation shows a shortfall, when is it funded?',
    options: [
      { label: 'Same day, from own funds if needed', rating: 'met' },
      { label: 'Next business day', rating: 'gap' },
      { label: 'When the cause is found', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.8.50R', 'CASS 15.8.51R'],
    findingText:
      'A shortfall on the internal reconciliation is not funded on the same day.',
    nextStep:
      "Fund any shortfall the same day, using the firm's own money if you need to.",
  }),
  scored({
    id: 'E2',
    area: 'Discrepancies and notifications',
    text: 'How are external reconciliation breaks handled?',
    options: [
      {
        label:
          'Investigated and tracked to resolution, timing differences explained',
        rating: 'met',
      },
      { label: 'Investigated without a tracker or ageing', rating: 'partial' },
      { label: 'Carried forward without investigation', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.8.56R', 'CASS 15.8.57R'],
    findingText:
      'Breaks on the external reconciliation are not investigated and tracked through to resolution.',
    nextStep:
      'Investigate each break, explain timing differences, and track it until it is closed.',
  }),
  scored({
    id: 'E3',
    area: 'Discrepancies and notifications',
    text: 'Is there a defined trigger for telling the FCA about safeguarding failures?',
    options: [
      {
        label: 'Documented triggers matching the rule, with an owner',
        rating: 'met',
      },
      { label: 'Handled case by case', rating: 'partial' },
      { label: 'No process', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.8.60R'],
    findingText:
      'There is no documented trigger, with an owner, for telling the FCA about safeguarding failures.',
    nextStep:
      'Write down the notification triggers that match the rule, and name the person responsible.',
  }),
  scored({
    id: 'F1',
    area: 'Third parties and acknowledgement letters',
    text: 'How were your safeguarding banks and custodians selected and reviewed?',
    options: [
      {
        label:
          'Documented due diligence at selection, and periodic reviews on record',
        rating: 'met',
      },
      { label: 'Selection documented, no periodic review', rating: 'partial' },
      { label: 'No documented due diligence', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.6.1R', 'CASS 15.6.3R', 'CASS 15.6.7R'],
    findingText:
      'Due diligence on safeguarding banks and custodians is missing, or periodic reviews are not on record.',
    nextStep:
      'Document due diligence when you select each firm, and keep a record of periodic reviews.',
  }),
  scored({
    id: 'F2',
    area: 'Third parties and acknowledgement letters',
    text: 'Have you assessed whether to diversify where funds are held?',
    options: [
      { label: 'Assessed and recorded in the last 12 months', rating: 'met' },
      { label: 'Discussed, not recorded', rating: 'partial' },
      { label: 'Not considered', rating: 'gap' },
    ],
    ruleRefs: ['CASS 15.6.1R(2)', 'CASS 15.6.5R'],
    findingText:
      'You have not recorded an assessment, in the last 12 months, of whether to diversify where funds are held.',
    nextStep:
      'Assess whether to diversify, and record the outcome at least every 12 months.',
  }),
  scored({
    id: 'F3',
    area: 'Third parties and acknowledgement letters',
    text: 'Do you hold a countersigned FCA-template acknowledgement letter for every safeguarding account?',
    options: [
      { label: 'Yes, all, reviewed in the last 12 months', rating: 'met' },
      {
        label: 'Yes, but not reviewed, or some on old wording',
        rating: 'partial',
      },
      { label: 'Missing for one or more accounts', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.7.3R', 'CASS 15.7.5R', 'CASS 15.7.12R'],
    findingText:
      'You do not hold a current countersigned FCA-template acknowledgement letter for every safeguarding account.',
    nextStep:
      'Obtain a countersigned FCA-template letter for every account, and review them at least every 12 months.',
  }),
  scored({
    id: 'G1',
    area: 'Insurance or guarantee',
    text: 'Is there a plan and timetable for renewing or replacing the policy or guarantee?',
    options: [
      {
        label:
          'Decision due at least 3 months before expiry, with a segregation fallback plan',
        rating: 'met',
      },
      { label: 'Renewal tracked, no fallback plan', rating: 'partial' },
      { label: 'Not tracked', rating: 'critical' },
    ],
    ruleRefs: ['CASS 15.5.10R', 'CASS 15.5.14R'],
    findingText:
      'Renewal or replacement of the policy or guarantee is not planned at least 3 months before expiry, with a fallback to segregation.',
    nextStep:
      'Set a decision at least 3 months before expiry, and write a plan to move to segregation if cover is not renewed.',
    showIf: showsInsurance,
  }),
  scored({
    id: 'H1',
    area: 'Resolution pack',
    text: 'Do you have a resolution pack with a master document listing every component?',
    options: [
      { label: 'Complete, with master document', rating: 'met' },
      { label: 'Partially assembled', rating: 'gap' },
      { label: 'No pack', rating: 'critical' },
    ],
    ruleRefs: ['CASS 10A.1.3R', 'CASS 10A.2.1R'],
    findingText:
      'The resolution pack is incomplete, or it has no master document listing every component.',
    nextStep:
      'Complete the pack and keep a master document that lists every component.',
  }),
  scored({
    id: 'H2',
    area: 'Resolution pack',
    text: 'Could an insolvency practitioner retrieve it within 48 hours, with key items immediately?',
    options: [
      { label: 'Tested in the last 12 months', rating: 'met' },
      { label: 'Believed so, never tested', rating: 'partial' },
      { label: 'No', rating: 'critical' },
    ],
    ruleRefs: ['CASS 10A.1.7R', 'CASS 10A.1.9E'],
    findingText:
      'You have not shown that an insolvency practitioner could retrieve the pack within 48 hours, with key items available immediately.',
    nextStep:
      'Test retrieval at least every 12 months, and record that key items are available immediately.',
  }),
  scored({
    id: 'H3',
    area: 'Resolution pack',
    text: 'How quickly are material changes reflected in the pack?',
    options: [
      { label: 'Within 5 business days, with a change trigger', rating: 'met' },
      { label: 'At periodic reviews', rating: 'partial' },
      { label: 'Not maintained', rating: 'gap' },
    ],
    ruleRefs: ['CASS 10A.1.11R'],
    findingText:
      'Material changes are not reflected in the resolution pack within 5 business days.',
    nextStep:
      'Update the pack within 5 business days of a material change, and record what counts as a change.',
  }),
  scored({
    id: 'I1',
    area: 'Audit and reporting',
    text: 'Is an external safeguarding auditor appointed, with the period end and submission date known?',
    options: [
      { label: 'Appointed, dates planned', rating: 'met' },
      { label: 'Appointed, dates unclear', rating: 'partial' },
      { label: 'Not appointed', rating: 'critical' },
    ],
    ruleRefs: ['SUP 3A.3.2R', 'SUP 3A.9.6R', 'SUP 3A.9.7R'],
    findingText:
      'An external safeguarding auditor is not appointed with the period end and submission date known.',
    nextStep:
      'Appoint the auditor, and record the period end and the date the report will be submitted.',
    showIf: showsAuditor,
  }),
  scored({
    id: 'I2',
    area: 'Audit and reporting',
    text: 'Is the monthly safeguarding return submitted within 15 business days of each month end?',
    options: [
      {
        label: 'Every month, with a review step before submission',
        rating: 'met',
      },
      { label: 'Submitted, sometimes late or unreviewed', rating: 'partial' },
      { label: 'Not submitted', rating: 'critical' },
    ],
    ruleRefs: ['SUP 16.14A.3R'],
    findingText:
      'The monthly safeguarding return is not submitted within 15 business days of each month end, with a review before it goes in.',
    nextStep:
      'Submit the return within 15 business days of every month end, and review it before submission.',
  }),
];
