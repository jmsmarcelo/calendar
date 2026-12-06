import { createElements } from "./global.js";
import { controlCreate, calendarCreate } from "./calendar-view.js";

const calendar = {'body': document.body};
createElements({
    'header': ['body', 'header'],
    'calendar': ['body', 'main']
}, calendar);

controlCreate(calendar);
calendarCreate(calendar);