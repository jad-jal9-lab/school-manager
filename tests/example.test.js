import { describe, expect, test } from 'vitest';
import { parseCommand } from '../src/command-parser.js';
import { findByID, getTraineeCourses } from '../src/helpers.js';
import { validateDate, validateJoin } from '../src/courseCommands.js';

function errorMessage(run) {
  try {
    run();
    return '';
  } catch (error) {
    return error.message;
  }
}

describe('Command parser', () => {
  test('reads a trainee command', () => {
    const result = parseCommand('TRAINEE ADD Jo Lee');
    expect(result.command).toBe('TRAINEE');
    expect(result.subcommand).toBe('ADD');
    expect(result.args).toEqual(['Jo', 'Lee']);
  });

  test('ignores extra spaces', () => {
    const result = parseCommand('  COURSE  GETALL  ');
    expect(result.args).toEqual([]);
  });

  test('rejects extra arguments', () => {
    const message = errorMessage(() => parseCommand('COURSE GETALL 1'));
    expect(message).toBe('Too many arguments');
  });
});

describe('Trainees', () => {
  test('finds a trainee with ID zero', () => {
    const trainees = [{ id: 0, firstName: 'Jo', lastName: 'Lee' }];
    expect(findByID(trainees, '0', 'Trainee').firstName).toBe('Jo');
  });
});

describe('Course dates', () => {
  const invalidDate = 'Invalid start date. Must be in yyyy-MM-dd format';

  test('rejects years with more than four digits', () => {
    expect(errorMessage(() => validateDate('+010000-01'))).toBe(invalidDate);
    expect(errorMessage(() => validateDate('+010000-01-01'))).toBe(invalidDate);
    expect(errorMessage(() => validateDate('-000001-01'))).toBe(invalidDate);
  });

  test('accepts a leap day', () => {
    expect(errorMessage(() => validateDate('2028-02-29'))).toBe('');
  });

  test('rejects an impossible date', () => {
    expect(errorMessage(() => validateDate('2025-02-29'))).toBe(invalidDate);
  });

  test('rejects the wrong format', () => {
    expect(errorMessage(() => validateDate('2027-1-01'))).toBe(invalidDate);
  });
});

describe('Joining courses', () => {
  const trainee = { id: 1 };

  test('finds only courses the trainee joined', () => {
    const courses = [{ participants: [1, 2] }, { participants: [2] }];
    expect(getTraineeCourses(courses, 1)).toEqual([courses[0]]);
  });

  test('allows a new participant', () => {
    const course = { participants: [] };
    expect(errorMessage(() => validateJoin([course], course, trainee))).toBe(
      ''
    );
  });

  test('rejects duplicate enrollment', () => {
    const course = { participants: [1] };
    expect(errorMessage(() => validateJoin([course], course, trainee))).toBe(
      'The Trainee has already joined this course'
    );
  });

  test('rejects a full course', () => {
    const course = { participants: [] };
    for (let id = 2; id <= 21; id++) {
      course.participants.push(id);
    }
    expect(errorMessage(() => validateJoin([course], course, trainee))).toBe(
      'The course is full.'
    );
  });

  test('rejects a sixth course', () => {
    const courses = [];
    for (let i = 0; i < 5; i++) {
      courses.push({ participants: [1] });
    }
    const course = { participants: [] };
    expect(errorMessage(() => validateJoin(courses, course, trainee))).toBe(
      'A trainee is not allowed to join more than 5 courses.'
    );
  });
});
