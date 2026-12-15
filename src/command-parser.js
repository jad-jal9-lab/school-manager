// Turn a line such as "TRAINEE ADD Jo Lee" into a command, a subcommand and arguments.
export function parseCommand(userInput) {
  if (typeof userInput !== 'string' || !userInput.trim()) {
    throw new Error('Invalid input');
  }
  // Repeated spaces create empty strings, so remove them before reading the positions.
  const parts = userInput
    .trim()
    .split(' ')
    .filter((part) => part !== '');
  if (parts.length < 2) {
    throw new Error('Command must have at least a command and a subcommand');
  }
  // The first two words select the operation. Everything after them is input for it.
  const command = parts[0];
  const subcommand = parts[1];
  const args = parts.slice(2);

  // Reject extra arguments here. Each operation has its own message for missing values.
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

/*
  // Handle course names containing spaces
  let args = parts.slice(2); 
  if (command === 'COURSE') {
    if (subcommand === 'ADD' && args.length > 2) {
      args = [args.slice(0, -1).join(' '), args.at(-1)];
    }

    if (subcommand === 'UPDATE' && args.length > 3) {
      args = [args[0], args.slice(1, -1).join(' '), args.at(-1)];
    }
  }
    */
