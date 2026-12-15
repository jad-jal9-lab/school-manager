import { describe, expect, test } from 'vitest';
import { parseCommand } from '../src/command-parser.js';
import { findByID, getTraineeCourses } from '../src/helpers.js';
import { validateDate, validateJoin } from '../src/courseCommands.js';

// Run the supplied function inside try so tests can compare the exact error message.
function errorMessage(run) {
  try {
    run();
    // An empty string means the function completed without throwing.
    return '';
  } catch (error) {
    return error.message;
  }
}

// Check the parsed values without running the CLI or writing any data.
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
    // Pass a function so parseCommand runs inside errorMessage and its error can be caught.
    const message = errorMessage(() => parseCommand('COURSE GETALL 1'));
    expect(message).toBe('Too many arguments');
  });
});

// Test that a text ID from the CLI matches a numeric ID, even when it is zero.
describe('Trainees', () => {
  test('finds a trainee with ID zero', () => {
    const trainees = [{ id: 0, firstName: 'Jo', lastName: 'Lee' }];
    expect(findByID(trainees, '0', 'Trainee').firstName).toBe('Jo');
  });
});

// Cover both the required date format and real calendar dates.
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

// Use small sample records to test enrollment rules without touching the JSON files.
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
    // IDs 2 through 21 fill all 20 seats while keeping trainee 1 out of the list.
    for (let id = 2; id <= 21; id++) {
      course.participants.push(id);
    }
    expect(errorMessage(() => validateJoin([course], course, trainee))).toBe(
      'The course is full.'
    );
  });

  test('rejects a sixth course', () => {
    const courses = [];
    // Give the trainee five existing courses and try to join a separate, empty one.
    for (let i = 0; i < 5; i++) {
      courses.push({ participants: [1] });
    }
    const course = { participants: [] };
    expect(errorMessage(() => validateJoin(courses, course, trainee))).toBe(
      'A trainee is not allowed to join more than 5 courses.'
    );
  });
});
