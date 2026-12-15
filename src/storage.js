import fs from 'node:fs';

// Both files contain JSON arrays. The type selects trainees.json or courses.json.
function loadData(type) {
  try {
    // Read the file as text, then parse it into JavaScript values.
    const data = fs.readFileSync(`./data/${type}s.json`, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Report the failed read instead of treating a broken file as an empty list.
    throw new Error(`Error loading ${type} data: ${error.message}`);
  }
}

// Save the whole updated list because writing replaces the previous file contents.
function saveData(type, data) {
  try {
    // Convert the array to JSON text and wait for the write to finish before continuing.
    fs.writeFileSync(`./data/${type}s.json`, JSON.stringify(data));
  } catch (error) {
    throw new Error(`Error saving ${type} data: ${error.message}`);
  }
}

// These functions supply the file type so callers only deal with records.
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
