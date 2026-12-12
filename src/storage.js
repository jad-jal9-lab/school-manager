import fs from 'node:fs';

const TRAINEE_DATA_FILE_PATH = './data/trainees.json';
const COURSE_DATA_FILE_PATH = './data/courses.json';

export function loadTraineeData() {
  try {
    const traineeData = fs.readFileSync(TRAINEE_DATA_FILE_PATH, 'utf8');
    return JSON.parse(traineeData);
  } catch (error) {
    throw new Error('Error loading trainee data: ' + error.message);
  }
}

export function saveTraineeData(traineeData) {
  try {
    fs.writeFileSync(TRAINEE_DATA_FILE_PATH, JSON.stringify(traineeData));
  } catch (error) {
    throw new Error('Error saving trainee data: ' + error.message);
  }
}

export function loadCourseData() {
  try {
    const courseData = fs.readFileSync(COURSE_DATA_FILE_PATH, 'utf8');
    return JSON.parse(courseData);
  } catch (error) {
    throw new Error('Error loading course data: ' + error.message);
  }
}

export function saveCourseData(courseData) {
  try {
    fs.writeFileSync(COURSE_DATA_FILE_PATH, JSON.stringify(courseData));
  } catch (error) {
    throw new Error('Error saving course data: ' + error.message);
  }
}
