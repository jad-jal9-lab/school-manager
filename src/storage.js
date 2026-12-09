import fs from 'node:fs';

const TRAINEE_DATA_FILE_PATH = './data/trainees.json';
const COURSE_DATA_FILE_PATH = './data/courses.json';

export function loadTraineeData() {
  // Reading trainees.json file and return the data as a JavaScript object
  try {
    const traineeData = fs.readFileSync(TRAINEE_DATA_FILE_PATH, 'utf8');
    return JSON.parse(traineeData);
  } catch (error) {
    console.error('Error loading trainee data:', error.message);
    return [];
  }
}

export function saveTraineeData(traineeData) {
  // Use the fs module to write the updated trainee data back to the trainees.json file
  try {
    fs.writeFileSync(TRAINEE_DATA_FILE_PATH, JSON.stringify(traineeData));
  } catch (error) {
    console.error('Error saving trainee data:', error.message);
  }
}

export function loadCourseData() {
  try {
    const courseData = fs.readFileSync(COURSE_DATA_FILE_PATH, 'utf8');
    return JSON.parse(courseData);
  } catch (error) {
    console.error('Error loading course data:', error.message);
    return [];
  }
}

export function saveCourseData(courseData) {
  try {
    fs.writeFileSync(COURSE_DATA_FILE_PATH, JSON.stringify(courseData));
  } catch (error) {
    console.error('Error saving course data:', error.message);
  }
}
