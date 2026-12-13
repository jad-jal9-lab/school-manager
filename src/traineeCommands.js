import { saveTraineeData, loadTraineeData } from './storage.js';

export function addTrainee(firstName, lastName) {
  if (!firstName || !lastName) {
    throw new Error('Must provide first and last name');
  }

  const trainees = loadTraineeData();
  let newtraineeID = Math.floor(Math.random() * 100000);

  while (trainees.some((t) => t.id === newtraineeID)) {
    newtraineeID = Math.floor(Math.random() * 100000);
  }

  const newTrainee = { id: newtraineeID, firstName, lastName };
  trainees.push(newTrainee);
  saveTraineeData(trainees);
  return newTrainee;
}

export function updateTrainee(traineeId, firstName, lastName) {
  if (traineeId == null || traineeId === '' || !firstName || !lastName) {
    throw new Error('Must provide ID, first name and last name');
  }

  const trainees = loadTraineeData();
  const trainee = trainees.find((t) => t.id === Number(traineeId));

  if (!trainee) {
    throw new Error(`Trainee with ID ${traineeId} does not exist`);
  }

  trainee.firstName = firstName;
  trainee.lastName = lastName;
  saveTraineeData(trainees);
}

export function deleteTrainee(traineeId) {
  const trainees = loadTraineeData();

  if (
    traineeId == null ||
    traineeId === '' ||
    !trainees.some((t) => t.id === Number(traineeId))
  ) {
    throw new Error(`Trainee with ID ${traineeId} does not exist`);
  }

  const updatedTrainees = trainees.filter((t) => t.id !== Number(traineeId));

  saveTraineeData(updatedTrainees);
}

export function fetchTrainee(traineeId) {
  const trainees = loadTraineeData();
  const trainee = trainees.find((t) => t.id === Number(traineeId));

  if (traineeId == null || traineeId === '' || !trainee) {
    throw new Error(`Trainee with ID ${traineeId} does not exist`);
  }

  return trainee;
}

export function fetchAllTrainees() {
  return loadTraineeData();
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
