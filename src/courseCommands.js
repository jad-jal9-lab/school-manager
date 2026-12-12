import { generateID, findByID, getTraineeCourses } from './helpers.js';
import { saveCourseData, loadCourseData, loadTraineeData } from './storage.js';

export function validateDate(startDate) {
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
  const newCourse = {
    id: generateID(courses, 'course'),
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
  const course = findByID(courses, courseId, 'Course');

  validateDate(startDate);

  course.name = name;
  course.startDate = startDate;

  saveCourseData(courses);

  return course;
}

export function deleteCourse(courseId) {
  const courses = loadCourseData();
  const course = findByID(courses, courseId, 'Course');

  const updatedCourses = courses.filter((c) => c.id !== course.id);

  saveCourseData(updatedCourses);

  return course;
}

export function fetchCourse(courseId) {
  const courses = loadCourseData();
  const course = findByID(courses, courseId, 'Course');

  const participants = loadTraineeData().filter((t) =>
    course.participants.includes(t.id)
  );
  return { ...course, participants };
}

export function fetchAllCourses() {
  return loadCourseData().sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );
}

function getEnrollmentData(courseId, traineeId) {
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

  const course = findByID(courses, courseId, 'Course');
  const trainee = findByID(trainees, traineeId, 'Trainee');

  return { courses, course, trainee };
}

export function isCourseFull(course) {
  return course.participants.length >= 20;
}

export function validateJoin(courses, course, trainee) {
  if (course.participants.includes(trainee.id)) {
    throw new Error('The Trainee has already joined this course');
  }

  if (isCourseFull(course)) {
    throw new Error('The course is full.');
  }

  const joinedCourses = getTraineeCourses(courses, trainee.id);

  if (joinedCourses.length >= 5) {
    throw new Error('A trainee is not allowed to join more than 5 courses.');
  }
}

export function joinCourse(courseId, traineeId) {
  const { courses, course, trainee } = getEnrollmentData(courseId, traineeId);
  validateJoin(courses, course, trainee);

  course.participants.push(trainee.id);
  saveCourseData(courses);

  return { trainee, course };
}

export function leaveCourse(courseId, traineeId) {
  const { courses, course, trainee } = getEnrollmentData(courseId, traineeId);
  if (!course.participants.includes(trainee.id)) {
    throw new Error('The Trainee did not join the course');
  }

  course.participants = course.participants.filter((id) => id !== trainee.id);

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
