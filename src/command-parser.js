export function parseCommand(userInput) {
  if (typeof userInput !== 'string' || !userInput.trim()) {
    throw new Error('Invalid input');
  }
  const parts = userInput
    .trim()
    .split(' ')
    .filter((part) => part !== '');
  if (parts.length < 2) {
    throw new Error('Command must have at least a command and a subcommand');
  }
  const command = parts[0];
  const subcommand = parts[1];
  const args = parts.slice(2);

  const limits = {
    ADD: 2,
    UPDATE: 3,
    DELETE: 1,
    GET: 1,
    GETALL: 0,
    JOIN: 2,
    LEAVE: 2,
  };
  if (args.length > limits[subcommand]) {
    throw new Error('Too many arguments');
  }

  return {
    command,
    subcommand,
    args,
  };
}
