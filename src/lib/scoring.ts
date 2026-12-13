import type {
  Answers,
  OverallLevel,
  ProfileAnswers,
  Question,
  Rating,
} from '../types';

export const POINTS: Record<Rating, number> = {
  met: 0,
  partial: 1,
  gap: 2,
  critical: 3,
};

export const RATING_LABEL: Record<Rating, string> = {
  met: 'Met',
  partial: 'Partial',
  gap: 'Gap',
  critical: 'Critical',
};

const SEVERITY: Record<Rating, number> = {
  met: 0,
  partial: 1,
  gap: 2,
  critical: 3,
};

export type AreaGroup = {
  letter: string;
  title: string;
  questions: Question[];
};

export type AreaSummary = {
  letter: string;
  title: string;
  rating: Rating | null;
  questionCount: number;
};

export type ScoredItem = {
  id: string;
  letter: string;
  areaTitle: string;
  text: string;
  answer: string;
  rating: Rating;
  findingText: string;
  nextStep: string;
  ruleRefs: string[];
};

export type AssessmentResult = {
  visibleCount: number;
  points: number;
  percent: number;
  overall: OverallLevel;
  areas: AreaSummary[];
  priority: ScoredItem[];
  partials: ScoredItem[];
  metAreas: AreaSummary[];
};

export function worstRating(ratings: Rating[]): Rating | null {
  if (ratings.length === 0) {
    return null;
  }

  return ratings.reduce((worst, rating) =>
    SEVERITY[rating] > SEVERITY[worst] ? rating : worst,
  );
}

export function overallLevel(areaRatings: Rating[]): OverallLevel {
  const worst = worstRating(areaRatings);
  if (worst === 'critical') {
    return 'Urgent attention';
  }
  if (worst === 'gap') {
    return 'Gaps to close';
  }
  if (worst === 'partial') {
    return 'Nearly ready';
  }
  return 'Ready';
}

export function healthScorePercent(
  points: number,
  visibleQuestionCount: number,
): number {
  if (visibleQuestionCount === 0) {
    return 100;
  }
  return 100 * (1 - points / (3 * visibleQuestionCount));
}

export function optionRating(
  question: Question,
  label: string,
): Rating | undefined {
  return question.options.find((option) => option.label === label)?.rating;
}

export function visibleQuestions(
  questions: readonly Question[],
  profile: ProfileAnswers,
): Question[] {
  return questions.filter((question) =>
    question.showIf ? question.showIf(profile) : true,
  );
}

export function visibleAreas(
  questions: readonly Question[],
  profile: ProfileAnswers,
): AreaGroup[] {
  const areas: AreaGroup[] = [];

  for (const question of visibleQuestions(questions, profile)) {
    const letter = question.id.charAt(0);
    const existing = areas.find((area) => area.letter === letter);
    if (existing) {
      existing.questions.push(question);
    } else {
      areas.push({
        letter,
        title: question.area,
        questions: [question],
      });
    }
  }

  return areas;
}

export function assess(
  questions: readonly Question[],
  profile: ProfileAnswers,
  answers: Answers,
): AssessmentResult {
  const visible = visibleQuestions(questions, profile);
  const items: ScoredItem[] = [];
  let points = 0;

  for (const question of visible) {
    const answer = answers[question.id];
    if (!answer) {
      continue;
    }
    const rating = optionRating(question, answer);
    if (!rating) {
      continue;
    }
    points += POINTS[rating];
    items.push({
      id: question.id,
      letter: question.id.charAt(0),
      areaTitle: question.area,
      text: question.text,
      answer,
      rating,
      findingText: question.findingText,
      nextStep: question.nextStep,
      ruleRefs: question.ruleRefs,
    });
  }

  const areas = visibleAreas(questions, profile).map((area) => {
    const ratings = items
      .filter((item) => item.letter === area.letter)
      .map((item) => item.rating);
    return {
      letter: area.letter,
      title: area.title,
      rating: worstRating(ratings),
      questionCount: area.questions.length,
    };
  });

  const areaRatings = areas.flatMap((area) =>
    area.rating ? [area.rating] : [],
  );

  return {
    visibleCount: visible.length,
    points,
    percent: healthScorePercent(points, visible.length),
    overall: overallLevel(areaRatings),
    areas,
    priority: [
      ...items.filter((item) => item.rating === 'critical'),
      ...items.filter((item) => item.rating === 'gap'),
    ],
    partials: items.filter((item) => item.rating === 'partial'),
    metAreas: areas.filter((area) => area.rating === 'met'),
  };
}
