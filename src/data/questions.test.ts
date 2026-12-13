import { describe, expect, it } from 'vitest';
import type { Rating } from '../types';
import { profileQuestions, questions, ruleUrl } from './questions';

const optionRatings: Record<string, Rating[]> = {
  A1: ['met', 'partial', 'critical'],
  A2: ['met', 'partial', 'gap'],
  B1: ['met', 'partial', 'critical'],
  B2: ['met', 'partial', 'critical'],
  B3: ['met', 'partial', 'gap'],
  C1: ['met', 'gap', 'critical'],
  C2: ['met', 'partial', 'gap'],
  C3: ['met', 'partial', 'gap'],
  C4: ['met', 'partial', 'gap'],
  D1: ['met', 'gap', 'critical'],
  D2: ['met', 'partial', 'gap'],
  E1: ['met', 'gap', 'critical'],
  E2: ['met', 'partial', 'gap'],
  E3: ['met', 'partial', 'gap'],
  F1: ['met', 'partial', 'gap'],
  F2: ['met', 'partial', 'gap'],
  F3: ['met', 'partial', 'critical'],
  G1: ['met', 'partial', 'critical'],
  H1: ['met', 'gap', 'critical'],
  H2: ['met', 'partial', 'critical'],
  H3: ['met', 'partial', 'gap'],
  I1: ['met', 'partial', 'critical'],
  I2: ['met', 'partial', 'critical'],
};

describe('question bank', () => {
  it('lists the scored questions in area order', () => {
    expect(questions.map((question) => question.id)).toEqual(
      Object.keys(optionRatings),
    );
  });

  it('adds Not sure, rated gap, as the last option on every scored question', () => {
    for (const question of questions) {
      expect(question.options.at(-1)).toEqual({
        label: 'Not sure',
        rating: 'gap',
      });
      expect(
        question.options.filter((option) => option.label === 'Not sure'),
      ).toHaveLength(1);
      expect(question.options.slice(0, -1).map((option) => option.rating)).toEqual(
        optionRatings[question.id],
      );
      expect(question.findingText.trim().length).toBeGreaterThan(0);
      expect(question.nextStep.trim().length).toBeGreaterThan(0);
      expect(question.ruleRefs.length).toBeGreaterThan(0);
      expect(question.text.includes('TODO')).toBe(false);
    }
  });

  it('keeps P1 to P4 as a separate unscored list', () => {
    expect(profileQuestions.map((question) => question.id)).toEqual([
      'P1',
      'P2',
      'P3',
      'P4',
    ]);
    expect(profileQuestions[1]?.options).toEqual([
      'Segregation only',
      'Insurance or guarantee only',
      'Both',
    ]);
    expect(profileQuestions[2]?.options).toEqual(['Yes', 'No', 'Not sure']);
    const scoredIds = new Set(questions.map((question) => question.id));
    for (const question of profileQuestions) {
      expect(scoredIds.has(question.id)).toBe(false);
    }
  });

  it('shows G1 only for insurance or both, and I1 only for yes or not sure', () => {
    const insurance = questions.find((question) => question.id === 'G1');
    const auditor = questions.find((question) => question.id === 'I1');
    if (!insurance?.showIf || !auditor?.showIf) {
      throw new Error('G1 and I1 must be conditional');
    }

    expect(insurance.showIf({ P2: 'Segregation only' })).toBe(false);
    expect(insurance.showIf({ P2: 'Insurance or guarantee only' })).toBe(true);
    expect(insurance.showIf({ P2: 'Both' })).toBe(true);
    expect(insurance.showIf({})).toBe(false);

    expect(auditor.showIf({ P3: 'No' })).toBe(false);
    expect(auditor.showIf({ P3: 'Yes' })).toBe(true);
    expect(auditor.showIf({ P3: 'Not sure' })).toBe(true);
    expect(auditor.showIf({})).toBe(false);

    for (const question of questions) {
      if (question.id !== 'G1' && question.id !== 'I1') {
        expect(question.showIf).toBeUndefined();
      }
    }
  });

  it('links each rule family to the FCA Handbook', () => {
    const expected: Record<string, string> = {
      'CASS 15': 'https://handbook.fca.org.uk/handbook/cass15',
      'CASS 10A': 'https://handbook.fca.org.uk/handbook/cass10a',
      'SUP 3A': 'https://handbook.fca.org.uk/handbook/sup3a',
      'SUP 16.14A': 'https://handbook.fca.org.uk/handbook/sup16/sup16s14a',
    };

    for (const question of questions) {
      for (const ruleRef of question.ruleRefs) {
        const prefix = Object.keys(expected).find((key) =>
          ruleRef.startsWith(key),
        );
        expect(prefix, ruleRef).toBeTruthy();
        expect(ruleUrl(ruleRef)).toBe(expected[prefix as string]);
      }
    }
  });
});
