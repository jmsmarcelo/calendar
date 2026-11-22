import { elemCreate } from "./global.js";
import { calendarCreate } from "./calendar.js";

const calendar = {'body': document.body};
elemCreate({
    'calendar': ['body', 'main']
}, calendar);

let date = new Date();
calendarCreate(calendar, date.getFullYear());
console.log(calendar['m0']);