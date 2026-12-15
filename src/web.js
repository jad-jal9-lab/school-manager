// The web interface calls the same functions as the CLI using form fields and URL values.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addCourse,
  deleteCourse,
  fetchAllCourses,
  fetchCourse,
  joinCourse,
  leaveCourse,
  updateCourse,
} from './courseCommands.js';
import {
  addTrainee,
  deleteTrainee,
  fetchAllTrainees,
  fetchTrainee,
  updateTrainee,
} from './traineeCommands.js';

// Locate the views and public folders relative to this file.
const directory = path.dirname(fileURLToPath(import.meta.url));

// Build the app separately from starting the server so tests can choose their own port.
export function createApp() {
  const app = express();
  // EJS turns the templates in views into HTML using the data supplied to res.render.
  app.set('view engine', 'ejs');
  app.set('views', path.join(directory, '../views'));
  // Make submitted form fields available through req.body.
  app.use(express.urlencoded({ extended: false }));
  // Serve files such as public/styles.css directly to the browser.
  app.use(express.static(path.join(directory, '../public')));

  // Give each request its own default messages before passing it to the next handler.
  app.use((req, res, next) => {
    res.locals.error = null;
    res.locals.success = null;
    next();
  });

  // Load both lists so the dashboard can show their current totals.
  app.get('/', (req, res) => {
    res.render('dashboard', {
      trainees: fetchAllTrainees(),
      courses: fetchAllCourses(),
    });
  });

  // Render the trainee list each time the browser requests it.
  app.get('/trainees', (req, res) => {
    res.render('trainees/index', { trainees: fetchAllTrainees() });
  });

  // An empty trainee gives the shared form blank fields for a new record.
  app.get('/trainees/new', (req, res) => {
    res.render('trainees/form', { trainee: {}, formAction: '/trainees', title: 'Add trainee' });
  });

  // The input names in the form become keys in req.body.
  app.post('/trainees', (req, res) => {
    try {
      addTrainee(req.body.firstName?.trim(), req.body.lastName?.trim());
      // Redirect after saving so refreshing the list does not submit the form again.
      res.redirect('/trainees');
    } catch (error) {
      // Show the submitted values again so the user can correct them.
      res.status(400).render('trainees/form', {
        trainee: req.body,
        formAction: '/trainees',
        title: 'Add trainee',
        error: error.message,
      });
    }
  });

  // Read the ID from the URL and fill the same form with the saved trainee.
  app.get('/trainees/:id/edit', (req, res) => {
    try {
      res.render('trainees/form', {
        trainee: fetchTrainee(req.params.id),
        formAction: `/trainees/${req.params.id}`,
        title: 'Edit trainee',
      });
    } catch (error) {
      res.status(404).render('error', { error: error.message });
    }
  });

  // Use the URL to identify the record and the form fields to supply the changes.
  app.post('/trainees/:id', (req, res) => {
    try {
      updateTrainee(req.params.id, req.body.firstName?.trim(), req.body.lastName?.trim());
      res.redirect('/trainees');
    } catch (error) {
      res.status(400).render('trainees/form', {
        trainee: { id: req.params.id, ...req.body },
        formAction: `/trainees/${req.params.id}`,
        title: 'Edit trainee',
        error: error.message,
      });
    }
  });

  // The delete button submits a POST request for one trainee.
  app.post('/trainees/:id/delete', (req, res) => {
    try {
      deleteTrainee(req.params.id);
      res.redirect('/trainees');
    } catch (error) {
      res.status(404).render('error', { error: error.message });
    }
  });

  // The template matches participant IDs from courses with names from trainees.
  app.get('/courses', (req, res) => {
    res.render('courses/index', {
      courses: fetchAllCourses(),
      trainees: fetchAllTrainees(),
    });
  });

  // The form action tells the browser where to send the new course.
  app.get('/courses/new', (req, res) => {
    res.render('courses/form', { course: {}, formAction: '/courses', title: 'Add course' });
  });

  // Pass the submitted name and date through the same validation used by the CLI.
  app.post('/courses', (req, res) => {
    try {
      addCourse(req.body.name?.trim(), req.body.startDate);
      res.redirect('/courses');
    } catch (error) {
      res.status(400).render('courses/form', {
        course: req.body,
        formAction: '/courses',
        title: 'Add course',
        error: error.message,
      });
    }
  });

  // Load the selected course and point the form at its update route.
  app.get('/courses/:id/edit', (req, res) => {
    try {
      res.render('courses/form', {
        course: fetchCourse(req.params.id),
        formAction: `/courses/${req.params.id}`,
        title: 'Edit course',
      });
    } catch (error) {
      res.status(404).render('error', { error: error.message });
    }
  });

  // Keep the course ID from the URL while changing the submitted fields.
  app.post('/courses/:id', (req, res) => {
    try {
      updateCourse(req.params.id, req.body.name?.trim(), req.body.startDate);
      res.redirect('/courses');
    } catch (error) {
      res.status(400).render('courses/form', {
        course: { id: req.params.id, ...req.body },
        formAction: `/courses/${req.params.id}`,
        title: 'Edit course',
        error: error.message,
      });
    }
  });

  // Delete the selected course and return to the refreshed list.
  app.post('/courses/:id/delete', (req, res) => {
    try {
      deleteCourse(req.params.id);
      res.redirect('/courses');
    } catch (error) {
      res.status(404).render('error', { error: error.message });
    }
  });

  // The URL identifies the course and the dropdown supplies the trainee ID.
  app.post('/courses/:courseId/join', (req, res) => {
    try {
      joinCourse(req.params.courseId, req.body.traineeId);
      res.redirect('/courses');
    } catch (error) {
      res.status(400).render('error', { error: error.message });
    }
  });

  // The Leave button already identifies both records, so both IDs are in the URL.
  app.post('/courses/:courseId/leave/:traineeId', (req, res) => {
    try {
      leaveCourse(req.params.courseId, req.params.traineeId);
      res.redirect('/courses');
    } catch (error) {
      res.status(400).render('error', { error: error.message });
    }
  });

  // Keep this last so only unmatched requests reach the not-found page.
  app.use((req, res) => res.status(404).render('error', { error: 'Page not found' }));
  return app;
}

// Start listening only when Node runs this file directly. Tests import createApp instead.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => {
    console.log(`School manager web UI listening on http://localhost:${port}`);
  });
}
