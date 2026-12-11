import promptSync from 'prompt-sync';
import chalk from 'chalk';
import { parseCommand } from './command-parser.js';

const prompt = promptSync({ sigint: true });

while (true) {
  const userInput = prompt('> ');

  if (userInput === 'QUIT' || userInput === 'q') {
    break;
  }

  try {
    const { command, subcommand, args } = parseCommand(userInput);
    if (command === 'TRAINEE') {
      // Call trainee commands
    } else if (command === 'COURSE') {
      // Call course commands
    } else {
      throw new Error('Invalid command');
    }
  } catch (error) {
    console.log(chalk.red('ERROR: ' + error.message));
  }
}
