import { saveCourseData, loadCourseData, loadTraineeData } from './storage.js';

function validateDate(startDate) {
  const date = new Date(startDate);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
    isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== startDate
  ) {
    throw new Error('Invalid start date. Must be in yyyy-MM-dd format');
  }
}

export function addCourse(name, startDate) {
  if (!name || !startDate) {
    throw new Error('Must provide course name and start date');
  }

  validateDate(startDate);

  const courses = loadCourseData();
  let newCourseID = Math.floor(Math.random() * 100000);

  while (courses.some((c) => c.ID === newCourseID)) {
    newCourseID = Math.floor(Math.random() * 100000);
  }

  const newCourse = {
    ID: newCourseID,
    name,
    startDate,
    participants: [],
  };

  courses.push(newCourse);
  saveCourseData(courses);

  return newCourse;
}

export function updateCourse(courseId, name, startDate) {
  if (courseId == null || courseId === '' || !name || !startDate) {
    throw new Error('Must provide ID, name and start date.');
  }

  const courses = loadCourseData();
  const course = courses.find((c) => c.ID === Number(courseId));

  if (!course) {
    throw new Error(`Course with ID ${courseId} does not exist`);
  }

  validateDate(startDate);

  course.name = name;
  course.startDate = startDate;

  saveCourseData(courses);

  return course;
}

export function deleteCourse(courseId) {
  const courses = loadCourseData();
  const course = courses.find((c) => c.ID === Number(courseId));

  if (courseId == null || courseId === '' || !course) {
    throw new Error(`Course with ID ${courseId} does not exist`);
  }

  const updatedCourses = courses.filter((c) => c.ID !== Number(courseId));

  saveCourseData(updatedCourses);

  return course;
}

export function fetchCourse(courseId) {
  const courses = loadCourseData();
  const course = courses.find((c) => c.ID === Number(courseId));

  if (courseId == null || courseId === '' || !course) {
    throw new Error(`Course with ID ${courseId} does not exist`);
  }

  return course;
}

export function fetchAllCourses() {
  return loadCourseData().sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );
}

export function joinCourse(courseId, traineeId) {
  if (
    courseId == null ||
    courseId === '' ||
    traineeId == null ||
    traineeId === ''
  ) {
    throw new Error('Must provide course ID and trainee ID');
  }

  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const course = courses.find((c) => c.ID === Number(courseId));
  const trainee = trainees.find((t) => t.ID === Number(traineeId));

  if (!course) {
    throw new Error(`Course with ID ${courseId} does not exist`);
  }

  if (!trainee) {
    throw new Error(`Trainee with ID ${traineeId} does not exist`);
  }

  if (course.participants.includes(trainee.ID)) {
    throw new Error('The Trainee has already joined this course');
  }

  if (course.participants.length >= 20) {
    throw new Error('The course is full.');
  }

  const joinedCourses = courses.filter((c) =>
    c.participants.includes(trainee.ID)
  );

  if (joinedCourses.length >= 5) {
    throw new Error('A trainee is not allowed to join more than 5 courses.');
  }

  course.participants.push(trainee.ID);
  saveCourseData(courses);

  return { trainee, course };
}

export function leaveCourse(courseId, traineeId) {
  if (
    courseId == null ||
    courseId === '' ||
    traineeId == null ||
    traineeId === ''
  ) {
    throw new Error('Must provide course ID and trainee ID');
  }

  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const course = courses.find((c) => c.ID === Number(courseId));
  const trainee = trainees.find((t) => t.ID === Number(traineeId));

  if (!course) {
    throw new Error(`Course with ID ${courseId} does not exist`);
  }

  if (!trainee) {
    throw new Error(`Trainee with ID ${traineeId} does not exist`);
  }

  if (!course.participants.includes(trainee.ID)) {
    throw new Error('The Trainee did not join the course');
  }

  course.participants = course.participants.filter((id) => id !== trainee.ID);

  saveCourseData(courses);

  return { trainee, course };
}

export function handleCourseCommand(subcommand, args) {
  switch (subcommand) {
    case 'ADD':
      return addCourse(...args);

    case 'UPDATE':
      return updateCourse(...args);

    case 'DELETE':
      return deleteCourse(...args);

    case 'GET':
      return fetchCourse(...args);

    case 'GETALL':
      return fetchAllCourses();

    case 'JOIN':
      return joinCourse(...args);

    case 'LEAVE':
      return leaveCourse(...args);

    default:
      throw new Error('Invalid subcommand');
  }
}
