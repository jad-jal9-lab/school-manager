# School Management

This is a school management application with both a command-line interface and a server-rendered web UI. The application allows users to manage courses and trainees, and enroll trainees in courses.
Project specification and requirements can be found in the following link: https://hub.hackyourfuture.nl/core-program-week-7

## Setup

1. Click on "Use this template" to create a new repository on your GitHub account based on this template. ![template](./assets/template.png)
2. Clone the newly created repository to your local machine.
3. Install the dependencies by running `npm install` in the terminal.
4. Start the application by running `npm start` in the terminal.

To start the web UI, run:

```bash
npm run start:web
```

Then open http://localhost:3000. Set `PORT` to use another port, for example
`PORT=8080 npm run start:web`.

## Tests

To run the tests, use the command `npm test` in the terminal. This will execute all the test files in the `tests` directory.

## Folder Structure

- `src`: directory contains all the source code for your application. Those are the JavaScript files that will implement the logic for your CLI application.
- `tests`: directory contains all the test files for your application.
- `data`: directory will contain the data of the trainees and courses. This is where the data is saved.

## Architecture

High level of the architecture of the application

![Diagram of the architecture](./assets/architecture-chart.png)

As you can see, the application is divided into several components:

- **Command Parser**: Responsible for parsing the user input, extracting the command, subcommand, and arguments, and returning them in a structured format.

- **Course/Trainee Command handler**: Reads the subcommand and calls the appropriate function with the arguments.

- **Storage**: Responsible for saving and loading data from a file. This will be used to persist the courses and trainee data.
- **Web UI**: Express routes call the same trainee/course operations as the CLI and render HTML with EJS templates. Static CSS is served from `public`.

## Source files

- `index.js`: The entry point of your application. It will ask the user for input, parse the command, and call the appropriate handler trainees handler / mentor handler based on the command.
- `command-parser.js`: Contains the logic to parse (read and process) the user input.
- `traineeCommands.js`: Contains functions related to trainee management, such as adding a trainee, listing trainees, etc.
- `courseCommands.js`: Contains functions related to course management, such as adding a course, listing courses, etc.
- `storage.js`: Contains functions to save and load data from a JSON file, which will be used to persist the courses and trainee data.
- `web.js`: Express server entry point and web routes.
- `views`: EJS pages for the dashboard, trainees, and courses.
- `public`: Static stylesheets for the web UI.

You may create additional files if needed.

## Web features

The web UI supports:

- Creating, editing, listing, and deleting trainees.
- Creating, editing, listing, and deleting courses.
- Joining and leaving courses, subject to the existing capacity and enrollment rules.

The application continues to use `data/trainees.json` and `data/courses.json` for persistence. The web server and CLI should not write to the same files concurrently.
