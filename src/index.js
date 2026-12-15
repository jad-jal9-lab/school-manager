import promptSync from 'prompt-sync';
import chalk from 'chalk';
import { parseCommand } from './command-parser.js';
import { handleTraineeCommand } from './traineeCommands.js';
import { handleCourseCommand, isCourseFull } from './courseCommands.js';

// Set up the prompt once. Ctrl+C can stop the program while it waits for input.
const prompt = promptSync({ sigint: true });
// Use the command name as a key to look up the wording for a successful change.
const actions = {
  ADD: 'CREATED',
  UPDATE: 'UPDATED',
  DELETE: 'DELETED',
  JOIN: 'Joined',
  LEAVE: 'Left',
};

// Keep record formatting separate from the functions that read and save data.
function traineeInfo(trainee) {
  return `${trainee.id} ${trainee.firstName} ${trainee.lastName}`;
}

function courseInfo(course) {
  return `${course.id} ${course.name} ${course.startDate}`;
}

// GETALL returns a list. The other trainee commands return one trainee.
function printTrainee(subcommand, result) {
  if (subcommand === 'GETALL') {
    console.log('Trainees:');
    for (const trainee of result) {
      console.log(traineeInfo(trainee));
    }
    console.log('Total:', result.length);
  } else if (subcommand === 'GET') {
    // Extract only the course names. An empty list produces an empty string, so show None.
    const names = result.courses.map((course) => course.name);
    console.log(traineeInfo(result), 'Courses:', names.join(', ') || 'None');
  } else {
    console.log(actions[subcommand] + ':', traineeInfo(result));
  }
}

// The output depends on whether we received a list, one course or an enrollment.
function printCourse(subcommand, result) {
  if (subcommand === 'GETALL') {
    console.log('Courses:');
    for (const course of result) {
      // In the course list, participants contains IDs. We only need the count here.
      let line = courseInfo(course) + ' ' + course.participants.length;
      if (isCourseFull(course)) {
        line += ' FULL';
      }
      console.log(line);
    }
    console.log('Total:', result.length);
  } else if (subcommand === 'GET') {
    console.log(courseInfo(result));
    console.log(`Participants (${result.participants.length}):`);
    // For a single course, fetchCourse replaces the IDs with trainee details for display.
    for (const trainee of result.participants) {
      console.log('-', traineeInfo(trainee));
    }
  } else if (subcommand === 'JOIN' || subcommand === 'LEAVE') {
    // JOIN and LEAVE return both records so we can print their names without another lookup.
    const { trainee, course } = result;
    console.log(
      trainee.firstName,
      trainee.lastName,
      actions[subcommand],
      course.name
    );
  } else if (subcommand === 'DELETE') {
    console.log('DELETED:', result.id, result.name);
  } else {
    console.log(actions[subcommand] + ':', courseInfo(result));
  }
}

// Ask for another command after each result, even if the previous command failed.
while (true) {
  const userInput = prompt('> ').trim();

  // Check exit commands first because they have no subcommand.
  if (userInput === 'QUIT' || userInput === 'q') {
    break;
  }

  try {
    // Split the input into three values, then send the arguments to the matching handler.
    const { command, subcommand, args } = parseCommand(userInput);
    if (command === 'TRAINEE') {
      // The handler runs first. Its return value becomes the second argument to printTrainee.
      printTrainee(subcommand, handleTraineeCommand(subcommand, args));
    } else if (command === 'COURSE') {
      printCourse(subcommand, handleCourseCommand(subcommand, args));
    } else {
      throw new Error('Invalid command');
    }
  } catch (error) {
    // Show errors from parsing, validation or storage in one place.
    console.log(chalk.red('ERROR: ' + error.message));
  }
}
