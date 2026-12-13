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

const directory = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(directory, '../views'));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(directory, '../public')));

  app.use((req, res, next) => {
    res.locals.error = null;
    res.locals.success = null;
    next();
  });

  app.get('/', (req, res) => {
    res.render('dashboard', {
      trainees: fetchAllTrainees(),
      courses: fetchAllCourses(),
    });
  });

  app.get('/trainees', (req, res) => {
    res.render('trainees/index', { trainees: fetchAllTrainees() });
  });

  app.get('/trainees/new', (req, res) => {
    res.render('trainees/form', { trainee: {}, formAction: '/trainees', title: 'Add trainee' });
  });

  app.post('/trainees', (req, res) => {
    try {
      addTrainee(req.body.firstName?.trim(), req.body.lastName?.trim());
      res.redirect('/trainees');
    } catch (error) {
      res.status(400).render('trainees/form', {
        trainee: req.body,
        formAction: '/trainees',
        title: 'Add trainee',
        error: error.message,
      });
    }
  });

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

  app.post('/trainees/:id/delete', (req, res) => {
    try {
      deleteTrainee(req.params.id);
      res.redirect('/trainees');
    } catch (error) {
      res.status(404).render('error', { error: error.message });
    }
  });

  app.get('/courses', (req, res) => {
    res.render('courses/index', {
      courses: fetchAllCourses(),
      trainees: fetchAllTrainees(),
    });
  });

  app.get('/courses/new', (req, res) => {
    res.render('courses/form', { course: {}, formAction: '/courses', title: 'Add course' });
  });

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

  app.post('/courses/:id/delete', (req, res) => {
    try {
      deleteCourse(req.params.id);
      res.redirect('/courses');
    } catch (error) {
      res.status(404).render('error', { error: error.message });
    }
  });

  app.post('/courses/:courseId/join', (req, res) => {
    try {
      joinCourse(req.params.courseId, req.body.traineeId);
      res.redirect('/courses');
    } catch (error) {
      res.status(400).render('error', { error: error.message });
    }
  });

  app.post('/courses/:courseId/leave/:traineeId', (req, res) => {
    try {
      leaveCourse(req.params.courseId, req.params.traineeId);
      res.redirect('/courses');
    } catch (error) {
      res.status(400).render('error', { error: error.message });
    }
  });

  app.use((req, res) => res.status(404).render('error', { error: 'Page not found' }));
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => {
    console.log(`School manager web UI listening on http://localhost:${port}`);
  });
}
