import promptSync from 'prompt-sync';
import chalk from 'chalk';
import { parseCommand } from './command-parser.js';
import { handleTraineeCommand } from './traineeCommands.js';
import { handleCourseCommand, isCourseFull } from './courseCommands.js';

const prompt = promptSync({ sigint: true });
const actions = {
  ADD: 'CREATED',
  UPDATE: 'UPDATED',
  DELETE: 'DELETED',
  JOIN: 'Joined',
  LEAVE: 'Left',
};

function traineeInfo(trainee) {
  return `${trainee.id} ${trainee.firstName} ${trainee.lastName}`;
}

function courseInfo(course) {
  return `${course.id} ${course.name} ${course.startDate}`;
}

function printTrainee(subcommand, result) {
  if (subcommand === 'GETALL') {
    console.log('Trainees:');
    for (const trainee of result) {
      console.log(traineeInfo(trainee));
    }
    console.log('Total:', result.length);
  } else if (subcommand === 'GET') {
    const names = result.courses.map((course) => course.name);
    console.log(traineeInfo(result), 'Courses:', names.join(', ') || 'None');
  } else {
    console.log(actions[subcommand] + ':', traineeInfo(result));
  }
}

function printCourse(subcommand, result) {
  if (subcommand === 'GETALL') {
    console.log('Courses:');
    for (const course of result) {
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
    for (const trainee of result.participants) {
      console.log('-', traineeInfo(trainee));
    }
  } else if (subcommand === 'JOIN' || subcommand === 'LEAVE') {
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

while (true) {
  const userInput = prompt('> ').trim();

  if (userInput === 'QUIT' || userInput === 'q') {
    break;
  }

  try {
    const { command, subcommand, args } = parseCommand(userInput);
    if (command === 'TRAINEE') {
      printTrainee(subcommand, handleTraineeCommand(subcommand, args));
    } else if (command === 'COURSE') {
      printCourse(subcommand, handleCourseCommand(subcommand, args));
    } else {
      throw new Error('Invalid command');
    }
  } catch (error) {
    console.log(chalk.red('ERROR: ' + error.message));
  }
}
