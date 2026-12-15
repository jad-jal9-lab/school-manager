// IDs only need to be unique within the list we are adding to.
export function generateID(items, type) {
  // There are exactly 100,000 possible IDs, including zero.
  if (items.length >= 100000) {
    throw new Error(`No more ${type} IDs available`);
  }

  // Multiplying by 100,000 and rounding down gives an integer from 0 to 99,999.
  let id = Math.floor(Math.random() * 100000);
  // If any record already uses this ID, generate another one and check again.
  while (items.some((item) => item.id === id)) {
    id = Math.floor(Math.random() * 100000);
  }
  return id;
}

// Return the original object so the caller can update it inside the loaded array.
export function findByID(items, id, type) {
  // Terminal and form inputs are strings, but the JSON files store numeric IDs.
  const item = items.find((item) => String(item.id) === String(id));
  if (!item) {
    throw new Error(`${type} with ID ${id} does not exist`);
  }
  return item;
}

// Enrollment is stored on the course, so look for the trainee ID in each participant list.
export function getTraineeCourses(courses, traineeId) {
  return courses.filter((course) => course.participants.includes(traineeId));
}
