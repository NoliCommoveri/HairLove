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
import { notBuilt } from './not-built.js';
import { requests } from './requests.js';
import { requestDetail } from './request.js';
import { toSend } from './to-send.js';
import { templates } from './templates.js';
import { printPick, printEdit } from './print.js';
import { clients } from './clients.js';
import { clientProfile } from './client.js';
import { clientEdit } from './client-edit.js';
import { consultForm } from './form.js';
import { menu } from './menu.js';
import { serviceEditor } from './service.js';
import { timeMenu } from './time-menu.js';
import { locations } from './locations.js';
import { settings } from './settings.js';
import { payMethods } from './pay-methods.js';
import { updating, needsUpdate } from './updating.js';
import { notSent } from './not-sent.js';
import { myPage } from './my-page.js';
import { publicPage } from './public.js';
import { book } from './book.js';
import { bookHair } from './book-hair.js';
import { bookWhen } from './book-when.js';

import { owner } from './owner.js';
import { ownerStylist } from './owner-stylist.js';
import { questions } from './questions.js';
import { phoneCheck } from './phone-check.js';
import { myComments } from './my-comments.js';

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
  client: clientProfile,
  'client-edit': clientEdit,
  form: consultForm,
  menu,
  service: serviceEditor,
  'time-menu': timeMenu,
  locations,
  settings,
  'pay-methods': payMethods,
  updating,
  'needs-update': needsUpdate,
  'not-sent': notSent,
  request: requestDetail,
  'to-send': toSend,
  templates,
  print: printPick,
  'print-edit': printEdit,
  'my-page': myPage,
  public: publicPage,
  book,
  'book-hair': bookHair,
  'book-when': bookWhen,
  owner,
  'owner-stylist': ownerStylist,
  questions,
  'phone-check': phoneCheck,
  'my-comments': myComments,
  more,
  'not-built': notBuilt,
};
