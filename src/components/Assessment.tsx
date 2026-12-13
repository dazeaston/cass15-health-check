'use client';

import { useEffect, useState } from 'react';
import { profileQuestions, questions } from '../data/questions';
import { assess, visibleAreas } from '../lib/scoring';
import type { Answers, ProfileAnswers } from '../types';
import { ProfileScreen } from './ProfileScreen';
import { QuestionScreen } from './QuestionScreen';
import { ReportScreen } from './ReportScreen';
import { StartScreen } from './StartScreen';

type Step =
  | { kind: 'start' }
  | { kind: 'profile'; index: number }
  | { kind: 'area'; index: number }
  | { kind: 'report' };

export function Assessment() {
  const [step, setStep] = useState<Step>({ kind: 'start' });
  const [profile, setProfile] = useState<ProfileAnswers>({});
  const [answers, setAnswers] = useState<Answers>({});
  const areas = visibleAreas(questions, profile);

  const stepKey =
    step.kind === 'profile'
      ? `profile-${step.index}`
      : step.kind === 'area'
        ? `area-${areas[step.index]?.letter ?? step.index}`
        : step.kind;

  let screenTitle = 'CASS 15 Safeguarding Health Check';
  if (step.kind === 'profile') {
    screenTitle = `About your firm, question ${step.index + 1} of ${profileQuestions.length} — CASS 15 Safeguarding Health Check`;
  } else if (step.kind === 'area' && areas[step.index]) {
    const area = areas[step.index];
    screenTitle = `${area.letter}. ${area.title} — CASS 15 Safeguarding Health Check`;
  } else if (step.kind === 'report') {
    screenTitle = 'Your results — CASS 15 Safeguarding Health Check';
  }

  useEffect(() => {
    document.getElementById('step-heading')?.focus();
  }, [stepKey]);

  useEffect(() => {
    document.title = screenTitle;
  }, [screenTitle]);

  if (step.kind === 'start') {
    return (
      <StartScreen onStart={() => setStep({ kind: 'profile', index: 0 })} />
    );
  }

  if (step.kind === 'profile') {
    const question = profileQuestions[step.index];
    if (!question) {
      return null;
    }
    return (
      <ProfileScreen
        question={question}
        index={step.index}
        total={profileQuestions.length}
        value={profile[question.id]}
        onChange={(value) =>
          setProfile((current) => ({ ...current, [question.id]: value }))
        }
        onBack={() =>
          setStep(
            step.index === 0
              ? { kind: 'start' }
              : { kind: 'profile', index: step.index - 1 },
          )
        }
        onNext={() => {
          if (step.index < profileQuestions.length - 1) {
            setStep({ kind: 'profile', index: step.index + 1 });
            return;
          }
          setStep(
            areas.length === 0
              ? { kind: 'report' }
              : { kind: 'area', index: 0 },
          );
        }}
      />
    );
  }

  if (step.kind === 'area') {
    const area = areas[step.index];
    if (!area) {
      return null;
    }
    return (
      <QuestionScreen
        area={area}
        index={step.index}
        total={areas.length}
        answers={answers}
        onChange={(questionId, value) =>
          setAnswers((current) => ({ ...current, [questionId]: value }))
        }
        onBack={() =>
          setStep(
            step.index === 0
              ? { kind: 'profile', index: profileQuestions.length - 1 }
              : { kind: 'area', index: step.index - 1 },
          )
        }
        onNext={() =>
          setStep(
            step.index === areas.length - 1
              ? { kind: 'report' }
              : { kind: 'area', index: step.index + 1 },
          )
        }
      />
    );
  }

  return (
    <ReportScreen
      result={assess(questions, profile, answers)}
      onBack={() =>
        setStep(
          areas.length === 0
            ? { kind: 'profile', index: profileQuestions.length - 1 }
            : { kind: 'area', index: areas.length - 1 },
        )
      }
      onRestart={() => {
        setProfile({});
        setAnswers({});
        setStep({ kind: 'start' });
      }}
    />
  );
}
