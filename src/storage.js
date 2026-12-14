import fs from 'node:fs';

function loadData(type) {
  try {
    const data = fs.readFileSync(`./data/${type}s.json`, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    throw new Error(`Error loading ${type} data: ${error.message}`);
  }
}

function saveData(type, data) {
  try {
    fs.writeFileSync(`./data/${type}s.json`, JSON.stringify(data));
  } catch (error) {
    throw new Error(`Error saving ${type} data: ${error.message}`);
  }
}

export function loadTraineeData() {
  return loadData('trainee');
}

export function saveTraineeData(trainees) {
  saveData('trainee', trainees);
}

export function loadCourseData() {
  return loadData('course');
}

export function saveCourseData(courses) {
  saveData('course', courses);
}
