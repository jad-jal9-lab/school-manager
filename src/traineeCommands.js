import { generateID, findByID, getTraineeCourses } from './helpers.js';
import {
  saveTraineeData,
  loadTraineeData,
  loadCourseData,
  saveCourseData,
} from './storage.js';

// Check both names before generating an ID or changing any records.
export function addTrainee(firstName, lastName) {
  if (!firstName || !lastName) {
    throw new Error('Must provide first and last name');
  }

  // Load existing trainees first so saving the new list keeps the earlier records.
  const trainees = loadTraineeData();
  const newTrainee = {
    id: generateID(trainees, 'trainee'),
    firstName,
    lastName,
  };
  // push changes the array in memory. Saving makes the change survive a restart.
  trainees.push(newTrainee);
  saveTraineeData(trainees);
  return newTrainee;
}

// A numeric ID of zero is valid, so check for missing values explicitly.
export function updateTrainee(traineeId, firstName, lastName) {
  if (traineeId == null || traineeId === '' || !firstName || !lastName) {
    throw new Error('Must provide ID, first name and last name');
  }

  const trainees = loadTraineeData();
  // The returned trainee is part of the array we save below.
  const trainee = findByID(trainees, traineeId, 'Trainee');

  trainee.firstName = firstName;
  trainee.lastName = lastName;
  saveTraineeData(trainees);
  return trainee;
}

// Removing a trainee also requires cleaning up their course enrollments.
export function deleteTrainee(traineeId) {
  const trainees = loadTraineeData();

  const trainee = findByID(trainees, traineeId, 'Trainee');
  // Keep the other trainees in a new array and retain the deleted record for the result.
  const updatedTrainees = trainees.filter((t) => t.id !== trainee.id);

  const courses = loadCourseData();
  const joinedCourses = getTraineeCourses(courses, trainee.id);
  // The filtered list still refers to the same course objects in courses.
  for (const course of joinedCourses) {
    course.participants = course.participants.filter((id) => id !== trainee.id);
  }

  // Only rewrite the course file if this trainee was enrolled somewhere.
  if (joinedCourses.length > 0) {
    saveCourseData(courses);
  }
  saveTraineeData(updatedTrainees);
  return trainee;
}

// Look up the trainee and their courses for the detail view.
export function fetchTrainee(traineeId) {
  const trainees = loadTraineeData();
  const trainee = findByID(trainees, traineeId, 'Trainee');

  // The fixed YYYY-MM-DD format lets us sort dates as strings.
  const courses = getTraineeCourses(loadCourseData(), trainee.id).sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  // Add courses to a copy for display without changing the saved trainee.
  return { ...trainee, courses };
}

// Sort the loaded list by last name without rewriting the file.
export function fetchAllTrainees() {
  return loadTraineeData().sort((a, b) => a.lastName.localeCompare(b.lastName));
}

// Each case returns immediately, so no break is needed.
export function handleTraineeCommand(subcommand, args) {
  switch (subcommand) {
    case 'ADD':
      // Spread passes the first and last names as separate arguments.
      return addTrainee(...args);

    case 'UPDATE':
      return updateTrainee(...args);

    case 'DELETE':
      return deleteTrainee(...args);

    case 'GET':
      return fetchTrainee(...args);

    case 'GETALL':
      return fetchAllTrainees();

    default:
      throw new Error('Invalid subcommand');
  }
}
