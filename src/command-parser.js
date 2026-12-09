export function parseCommand(userInput) {
  // TODO: Implement the logic to parse the user input and return an object with the command, subcommand, and arguments
  if (typeof userInput !== 'string' || !userInput.trim()) {
    throw new Error('Invalid input');
  }
  const parts = userInput.trim().split(' ');
  const command = parts[0];
  const subcommand = parts[1];
  const args = parts.slice(2);

  return {
    command,
    subcommand,
    args,
  };
}
