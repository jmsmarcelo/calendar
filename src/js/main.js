import { createElements } from "./global.js";
import { calendarCreate } from "./calendar-view.js";

const calendar = {'body': document.body};
createElements({
    'header': ['body', 'header'],
    'nav': ['header', 'nav'],
    'info': ['nav', 'section'],
    'infoYear': ['info', 'span'],
    'set': ['nav', 'section'], 
    'calendar': ['body', 'main']
}, calendar);

calendarCreate(calendar);