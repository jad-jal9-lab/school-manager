import { generateID, findByID, getTraineeCourses } from './helpers.js';
import {
  saveTraineeData,
  loadTraineeData,
  loadCourseData,
  saveCourseData,
} from './storage.js';

export function addTrainee(firstName, lastName) {
  if (!firstName || !lastName) {
    throw new Error('Must provide first and last name');
  }

  const trainees = loadTraineeData();
  const newTrainee = {
    id: generateID(trainees, 'trainee'),
    firstName,
    lastName,
  };
  trainees.push(newTrainee);
  saveTraineeData(trainees);
  return newTrainee;
}

export function updateTrainee(traineeId, firstName, lastName) {
  if (traineeId == null || traineeId === '' || !firstName || !lastName) {
    throw new Error('Must provide ID, first name and last name');
  }

  const trainees = loadTraineeData();
  const trainee = findByID(trainees, traineeId, 'Trainee');

  trainee.firstName = firstName;
  trainee.lastName = lastName;
  saveTraineeData(trainees);
  return trainee;
}

export function deleteTrainee(traineeId) {
  const trainees = loadTraineeData();

  const trainee = findByID(trainees, traineeId, 'Trainee');
  const updatedTrainees = trainees.filter((t) => t.id !== trainee.id);

  const courses = loadCourseData();
  const joinedCourses = getTraineeCourses(courses, trainee.id);
  for (const course of joinedCourses) {
    course.participants = course.participants.filter((id) => id !== trainee.id);
  }

  if (joinedCourses.length > 0) {
    saveCourseData(courses);
  }
  saveTraineeData(updatedTrainees);
  return trainee;
}

export function fetchTrainee(traineeId) {
  const trainees = loadTraineeData();
  const trainee = findByID(trainees, traineeId, 'Trainee');

  const courses = getTraineeCourses(loadCourseData(), trainee.id).sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  return { ...trainee, courses };
}

export function fetchAllTrainees() {
  return loadTraineeData().sort((a, b) => a.lastName.localeCompare(b.lastName));
}

export function handleTraineeCommand(subcommand, args) {
  switch (subcommand) {
    case 'ADD':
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
