import { generateID, findByID, getTraineeCourses } from './helpers.js';
import { saveCourseData, loadCourseData, loadTraineeData } from './storage.js';

// Check both the spelling of the date and whether it exists on the calendar.
export function validateDate(startDate) {
  const date = new Date(startDate);

  if (
    // Require four digits for the year and two each for the month and day.
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
    // Stop here for an invalid date so we never call toISOString on it.
    isNaN(date.getTime()) ||
    // Compare with the input to catch dates like February 30 that roll into March.
    date.toISOString().slice(0, 10) !== startDate
  ) {
    throw new Error('Invalid start date. Must be in yyyy-MM-dd format');
  }
}

// Validate the new course before writing anything to disk.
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
    // Store trainee IDs here so a name change only needs to be saved once.
    participants: [],
  };

  courses.push(newCourse);
  saveCourseData(courses);

  return newCourse;
}

// Updating the name and date leaves the course ID and enrollments intact.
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

// Removing the course also removes its participant list.
export function deleteCourse(courseId) {
  const courses = loadCourseData();
  const course = findByID(courses, courseId, 'Course');

  const updatedCourses = courses.filter((c) => c.id !== course.id);

  saveCourseData(updatedCourses);

  return course;
}

// The detail view needs names, while the stored course only contains IDs.
export function fetchCourse(courseId) {
  const courses = loadCourseData();
  const course = findByID(courses, courseId, 'Course');

  const participants = loadTraineeData().filter((t) =>
    course.participants.includes(t.id)
  );
  // Replace participants on the returned copy only. The saved IDs stay unchanged.
  return { ...course, participants };
}

// Sort the loaded courses by start date, earliest first.
export function fetchAllCourses() {
  return loadCourseData().sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );
}

// JOIN and LEAVE both need two valid IDs and the records they refer to.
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

  // Keep the full list for saving and the two matching records for the operation.
  return { courses, course, trainee };
}

// Use the same capacity check for enrollment and the CLI's FULL label.
export function isCourseFull(course) {
  return course.participants.length >= 20;
}

// Check the rules before changing the participant list.
export function validateJoin(courses, course, trainee) {
  // Check duplicates first so an existing participant gets the right error even in a full course.
  if (course.participants.includes(trainee.id)) {
    throw new Error('The Trainee has already joined this course');
  }

  if (isCourseFull(course)) {
    throw new Error('The course is full.');
  }

  // Count all courses this trainee already attends before allowing another one.
  const joinedCourses = getTraineeCourses(courses, trainee.id);

  if (joinedCourses.length >= 5) {
    throw new Error('A trainee is not allowed to join more than 5 courses.');
  }
}

// The course belongs to the loaded array, so adding an ID also updates that array.
export function joinCourse(courseId, traineeId) {
  const { courses, course, trainee } = getEnrollmentData(courseId, traineeId);
  validateJoin(courses, course, trainee);

  course.participants.push(trainee.id);
  saveCourseData(courses);

  // Return both records so the CLI can show who joined which course.
  return { trainee, course };
}

// A trainee can only leave a course they have joined.
export function leaveCourse(courseId, traineeId) {
  const { courses, course, trainee } = getEnrollmentData(courseId, traineeId);
  if (!course.participants.includes(trainee.id)) {
    throw new Error('The Trainee did not join the course');
  }

  // Keep all other IDs. This removes the enrollment without deleting the trainee.
  course.participants = course.participants.filter((id) => id !== trainee.id);

  saveCourseData(courses);

  return { trainee, course };
}

// The parser passes the arguments in the same order as the command functions expect.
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
      // JOIN and LEAVE take the course ID first and the trainee ID second.
      return joinCourse(...args);

    case 'LEAVE':
      return leaveCourse(...args);

    default:
      throw new Error('Invalid subcommand');
  }
}
