import { createElements } from "./global.js";
import { calendarCreate } from "./calendar-view.js";

const calendar = {'body': document.body};
createElements({
    'calendar': ['body', 'main']
}, calendar);

let date = new Date();
calendarCreate(calendar, date.getFullYear());

console.log(Infinity);