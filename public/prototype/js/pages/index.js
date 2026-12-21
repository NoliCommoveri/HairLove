// Every screen of the prototype by its address (#name). Plan: §18.3 (screen list).
import { signIn, locked } from './sign-in.js';
import { firstSetup } from './first-setup.js';
import { recover, recoverEmail, recoverReset } from './recover.js';
import { today } from './today.js';
import { calendar } from './calendar.js';
import { appointment } from './appointment.js';
import { newAppointment, editAppointment } from './appt-form.js';
import { checkout } from './checkout.js';
import { youAre } from './you-are.js';
import { more } from './more.js';
import { requests, clients, notBuilt } from './not-built.js';

export const PAGES = {
  'you-are': youAre,
  'sign-in': signIn,
  locked,
  'first-setup': firstSetup,
  recover,
  'recover-email': recoverEmail,
  'recover-reset': recoverReset,
  today,
  calendar,
  appointment,
  'new-appointment': newAppointment,
  'edit-appointment': editAppointment,
  checkout,
  requests,
  clients,
  more,
  'not-built': notBuilt,
};
