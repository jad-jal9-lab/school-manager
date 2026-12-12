export function generateID(items, type) {
  if (items.length >= 100000) {
    throw new Error(`No more ${type} IDs available`);
  }

  let id = Math.floor(Math.random() * 100000);
  while (items.some((item) => item.id === id)) {
    id = Math.floor(Math.random() * 100000);
  }
  return id;
}

export function findByID(items, id, type) {
  const item = items.find((item) => String(item.id) === String(id));
  if (!item) {
    throw new Error(`${type} with ID ${id} does not exist`);
  }
  return item;
}

export function getTraineeCourses(courses, traineeId) {
  return courses.filter((course) => course.participants.includes(traineeId));
}
