export function parseCommand(userInput) {
  if (typeof userInput !== 'string' || !userInput.trim()) {
    throw new Error('Invalid input');
  }
  const parts = userInput.trim().split(' ');
  if (parts.length < 2) {
    throw new Error('Command must have at least a command and a subcommand');
  }
  const command = parts[0];
  const subcommand = parts[1];
  const args = parts.slice(2);

  return {
    command,
    subcommand,
    args,
  };
}
