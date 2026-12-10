import { describe, expect, it } from "vitest";

import { getNextLesson, isLessonUnlocked, lessons } from "@/lib/lessons";
import { requiredToPass } from "@/lib/quiz-utils";

describe("lesson content", () => {
  it("has contiguous orders starting at 1, in array order", () => {
    expect(lessons.map((l) => l.order)).toEqual(lessons.map((_, i) => i + 1));
  });

  it("has unique lesson ids and quiz ids", () => {
    const ids = lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const quizIds = lessons.flatMap((l) => l.quiz.map((q) => q.id));
    expect(new Set(quizIds).size).toBe(quizIds.length);
  });

  it.each(lessons.map((l) => [l.id, l] as const))("%s is complete and well-formed", (_, lesson) => {
    expect(lesson.sections.length).toBeGreaterThan(0);
    expect(lesson.takeaways.length).toBeGreaterThan(0);
    expect(lesson.quiz.length).toBeGreaterThanOrEqual(3);
    for (const q of lesson.quiz) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(0);
    }
    expect(requiredToPass(lesson.quiz.length)).toBeLessThanOrEqual(lesson.quiz.length);
  });
});

describe("unlocking", () => {
  const [first, second, third] = lessons;

  it("always opens lesson 1", () => {
    expect(isLessonUnlocked(1, [])).toBe(true);
  });

  it("locks a lesson until the previous one is completed", () => {
    expect(isLessonUnlocked(second.order, [])).toBe(false);
    expect(isLessonUnlocked(second.order, [first.id])).toBe(true);
  });

  it("keeps an already-completed lesson open even if its predecessor isn't done", () => {
    expect(isLessonUnlocked(third.order, [first.id])).toBe(false);
    expect(isLessonUnlocked(third.order, [first.id, third.id])).toBe(true);
  });

  it("finds the next lesson by order", () => {
    expect(getNextLesson(first.id)?.id).toBe(second.id);
    expect(getNextLesson(lessons[lessons.length - 1].id)).toBeUndefined();
  });
});
