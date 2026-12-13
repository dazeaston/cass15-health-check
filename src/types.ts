export type Rating = 'met' | 'partial' | 'gap' | 'critical';

export type OverallLevel =
  | 'Urgent attention'
  | 'Gaps to close'
  | 'Nearly ready'
  | 'Ready';

export type ProfileQuestionId = 'P1' | 'P2' | 'P3' | 'P4';

export type ProfileAnswers = Partial<Record<ProfileQuestionId, string>>;

export type ProfileQuestion = {
  id: ProfileQuestionId;
  text: string;
  options: readonly string[];
};

export type QuestionOption = {
  label: string;
  rating: Rating;
};

export type Question = {
  id: string;
  area: string;
  text: string;
  options: QuestionOption[];
  ruleRefs: string[];
  findingText: string;
  nextStep: string;
  showIf?: (profile: ProfileAnswers) => boolean;
};

export type Answers = Record<string, string>;
