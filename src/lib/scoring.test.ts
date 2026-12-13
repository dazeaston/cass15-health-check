import { describe, expect, it } from 'vitest';
import { questions } from '../data/questions';
import type { Answers, ProfileAnswers, Question, Rating } from '../types';
import {
  POINTS,
  assess,
  healthScorePercent,
  overallLevel,
  visibleQuestions,
  worstRating,
} from './scoring';

function sample(
  id: string,
  area: string,
  showIf?: Question['showIf'],
): Question {
  const ratings: Rating[] = ['met', 'partial', 'gap', 'critical'];
  return {
    id,
    area,
    text: `${id} text`,
    options: ratings.map((rating) => ({ label: rating, rating })),
    ruleRefs: ['CASS 15.2.4R'],
    findingText: `${id} finding`,
    nextStep: `${id} next`,
    showIf,
  };
}

describe('points', () => {
  it('scores met 0, partial 1, gap 2 and critical 3', () => {
    expect(POINTS.met).toBe(0);
    expect(POINTS.partial).toBe(1);
    expect(POINTS.gap).toBe(2);
    expect(POINTS.critical).toBe(3);
  });
});

describe('area rating', () => {
  it('uses the worst rating among answered questions in the area', () => {
    expect(worstRating(['met', 'partial', 'met'])).toBe('partial');
    expect(worstRating(['partial', 'gap'])).toBe('gap');
    expect(worstRating(['gap', 'critical', 'met'])).toBe('critical');
    expect(worstRating(['met'])).toBe('met');
    expect(worstRating([])).toBeNull();

    const result = assess(
      [
        sample('A1', 'Governance'),
        sample('A2', 'Governance'),
        sample('B1', 'Policies and records'),
      ],
      {},
      { A1: 'met', A2: 'gap', B1: 'partial' },
    );

    expect(result.areas.map((area) => [area.letter, area.rating])).toEqual([
      ['A', 'gap'],
      ['B', 'partial'],
    ]);
  });

  it('ignores unanswered questions when choosing the area rating', () => {
    const result = assess(
      [sample('A1', 'Governance'), sample('A2', 'Governance')],
      {},
      { A1: 'partial' },
    );

    expect(result.areas[0]?.rating).toBe('partial');
  });
});

describe('overall level', () => {
  it('follows critical, then gap, then partial, then ready', () => {
    expect(overallLevel(['critical', 'gap'])).toBe('Urgent attention');
    expect(overallLevel(['met', 'gap', 'partial'])).toBe('Gaps to close');
    expect(overallLevel(['met', 'partial'])).toBe('Nearly ready');
    expect(overallLevel(['met', 'met'])).toBe('Ready');
    expect(overallLevel([])).toBe('Ready');
  });

  it('judges the worst area, not a milder question in that area', () => {
    const urgent = assess(
      [sample('A1', 'Governance'), sample('A2', 'Governance')],
      {},
      { A1: 'met', A2: 'critical' },
    );
    const gaps = assess(
      [
        sample('A1', 'Governance'),
        sample('B1', 'Policies and records'),
      ],
      {},
      { A1: 'partial', B1: 'gap' },
    );
    const nearly = assess(
      [sample('A1', 'Governance'), sample('B1', 'Policies and records')],
      {},
      { A1: 'met', B1: 'partial' },
    );
    const ready = assess([sample('A1', 'Governance')], {}, { A1: 'met' });

    expect(urgent.overall).toBe('Urgent attention');
    expect(gaps.overall).toBe('Gaps to close');
    expect(nearly.overall).toBe('Nearly ready');
    expect(ready.overall).toBe('Ready');
  });
});

describe('health score', () => {
  it('calculates 100 times one minus points over three times the visible count', () => {
    expect(healthScorePercent(0, 1)).toBe(100);
    expect(healthScorePercent(1, 1)).toBeCloseTo(100 * (1 - 1 / 3));
    expect(healthScorePercent(2, 1)).toBeCloseTo(100 * (1 - 2 / 3));
    expect(healthScorePercent(3, 1)).toBe(0);
    expect(healthScorePercent(1, 2)).toBeCloseTo(100 * (1 - 1 / 6));
    expect(healthScorePercent(0, 0)).toBe(100);
  });

  it('uses the visible question count as the denominator', () => {
    const result = assess(
      [sample('A1', 'Governance'), sample('A2', 'Governance')],
      {},
      { A1: 'gap' },
    );

    expect(result.visibleCount).toBe(2);
    expect(result.points).toBe(2);
    expect(result.percent).toBeCloseTo(100 * (1 - 2 / 6));
  });
});

describe('conditional questions', () => {
  const bank = [
    sample('A1', 'Governance'),
    sample(
      'G1',
      'Insurance or guarantee',
      (profile) =>
        profile.P2 === 'Insurance or guarantee only' || profile.P2 === 'Both',
    ),
    sample('I2', 'Audit and reporting'),
    sample(
      'I1',
      'Audit and reporting',
      (profile) => profile.P3 === 'Yes' || profile.P3 === 'Not sure',
    ),
  ];

  it('excludes hidden questions from counts, points, area rating and overall level', () => {
    const profile: ProfileAnswers = { P2: 'Segregation only', P3: 'No' };
    const answers: Answers = {
      A1: 'met',
      G1: 'critical',
      I2: 'met',
      I1: 'critical',
    };
    const result = assess(bank, profile, answers);

    expect(visibleQuestions(bank, profile).map((question) => question.id)).toEqual([
      'A1',
      'I2',
    ]);
    expect(result.visibleCount).toBe(2);
    expect(result.points).toBe(0);
    expect(result.percent).toBe(100);
    expect(result.areas.map((area) => [area.letter, area.rating, area.questionCount])).toEqual([
      ['A', 'met', 1],
      ['I', 'met', 1],
    ]);
    expect(result.overall).toBe('Ready');
    expect(result.priority).toEqual([]);
  });

  it('includes a conditional question when its profile test passes', () => {
    const profile: ProfileAnswers = {
      P2: 'Insurance or guarantee only',
      P3: 'Not sure',
    };
    const result = assess(bank, profile, {
      A1: 'met',
      G1: 'critical',
      I2: 'partial',
      I1: 'gap',
    });

    expect(result.visibleCount).toBe(4);
    expect(result.points).toBe(POINTS.critical + POINTS.partial + POINTS.gap);
    expect(result.overall).toBe('Urgent attention');
    expect(result.priority.map((item) => item.id)).toEqual(['G1', 'I1']);
    expect(result.partials.map((item) => item.id)).toEqual(['I2']);
    expect(result.areas.find((area) => area.letter === 'I')?.questionCount).toBe(2);
  });

  it('keeps critical items ahead of gaps in question order', () => {
    const result = assess(
      [
        sample('A1', 'Governance'),
        sample('A2', 'Governance'),
        sample('D1', 'External reconciliation'),
      ],
      {},
      { A1: 'gap', A2: 'partial', D1: 'critical' },
    );

    expect(result.priority.map((item) => item.id)).toEqual(['D1', 'A1']);
    expect(result.partials.map((item) => item.id)).toEqual(['A2']);
    expect(result.metAreas).toEqual([]);
  });
});

describe('real question bank', () => {
  function answerAll(profile: ProfileAnswers, overrides: Answers = {}): Answers {
    const answers: Answers = {};
    for (const question of visibleQuestions(questions, profile)) {
      const met = question.options.find((option) => option.rating === 'met');
      if (!met) {
        throw new Error(`${question.id} has no met option`);
      }
      answers[question.id] = met.label;
    }
    return { ...answers, ...overrides };
  }

  it('drops G1 and I1 unless the profile calls for them', () => {
    const hidden = { P2: 'Segregation only', P3: 'No' } as const;
    const hiddenIds = visibleQuestions(questions, hidden).map((question) => question.id);
    expect(hiddenIds).not.toContain('G1');
    expect(hiddenIds).not.toContain('I1');
    expect(hiddenIds).toHaveLength(questions.length - 2);

    expect(
      visibleQuestions(questions, { P2: 'Both', P3: 'Yes' }),
    ).toHaveLength(questions.length);
    expect(
      visibleQuestions(questions, {
        P2: 'Insurance or guarantee only',
        P3: 'Not sure',
      }).map((question) => question.id),
    ).toEqual(expect.arrayContaining(['G1', 'I1']));
  });

  it('does not let a hidden critical answer change the score', () => {
    const profile = { P2: 'Segregation only', P3: 'No' } as const;
    const result = assess(
      questions,
      profile,
      answerAll(profile, { G1: 'Not tracked', I1: 'Not appointed' }),
    );

    expect(result.overall).toBe('Ready');
    expect(result.percent).toBe(100);
    expect(result.points).toBe(0);
    expect(result.priority.map((item) => item.id)).not.toContain('G1');
    expect(result.priority.map((item) => item.id)).not.toContain('I1');
    expect(result.areas.find((area) => area.letter === 'I')?.questionCount).toBe(1);
  });

  it('scores Not sure as a gap and shows insurance and audit questions when they apply', () => {
    const profile = { P2: 'Both', P3: 'Yes' } as const;
    const result = assess(
      questions,
      profile,
      answerAll(profile, {
        A1: 'Not sure',
        G1: 'Not tracked',
        I1: 'Not appointed',
      }),
    );

    expect(result.points).toBe(POINTS.gap + POINTS.critical + POINTS.critical);
    expect(result.overall).toBe('Urgent attention');
    expect(result.priority.map((item) => item.id)).toEqual(['G1', 'I1', 'A1']);
    expect(result.areas.find((area) => area.letter === 'G')?.rating).toBe(
      'critical',
    );
    expect(result.visibleCount).toBe(questions.length);
  });
});
