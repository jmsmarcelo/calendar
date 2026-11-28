import { createElements } from "./global.js";
import { weekdayOfDate, getMonthName, getWeekdayName, daysInMonth } from "./calendar.js";
import { getHolidays } from "./calendar-holidays.js";

function monthCreate(target, month) {
    createElements({
        [`s${month}`]: ['calendar', 'section'],
        [`m${month}`]: [`s${month}`, 'table'],
        [`m${month}tr`]: [`m${month}`, 'tr'],
        [`m${month}th`]: [`m${month}tr`, 'th', [['colSpan', '7'],['textContent', getMonthName(month)]]],
    }, target);
}

function weekdayCreate(target, month) {
    const map = {['m' + month + 'thWeekday']: ['m' + month, 'tr']};
    for(let weekdayIdx = 0; weekdayIdx < 7; weekdayIdx++) {
        // O prefixo hm separa o cabeçalho das linhas semanais m{month}w{week}.
        map[`hm${month}w${weekdayIdx}`] = [`m${month}thWeekday`, 'th', [['textContent', getWeekdayName(weekdayIdx).slice(0, 3)]]];
    }
    createElements(map, target);
}

export async function calendarCreate(target, year) {
    let weekday = weekdayOfDate(year, 0, 1);

    for(let monthIdx = 0; monthIdx < 12; monthIdx++) {
        monthCreate(target, monthIdx);
        weekdayCreate(target, monthIdx);

        const days = daysInMonth(year, monthIdx);
        let count = 1;
        let day = 1;
        let wId = 0;
        let dayPrint;
        let dayId;
        const map = {};
        while(day <= days) {
            let weekId = 'm' + monthIdx + 'w' + wId;
            map[weekId] = [`m${monthIdx}`, 'tr']
            for(let weekdayIdx = 0; weekdayIdx < 7; weekdayIdx++) {
                if((day > 1 || weekdayIdx >= weekday) && day <= days) {
                    dayPrint = day;
                    dayId = `m${monthIdx}d${day++}`;
                } else {
                    dayPrint = ' ';
                    dayId = `m${monthIdx}c${count++}`;
                }
                map[dayId] = [weekId, 'td', [['textContent', dayPrint]]];
            }
            wId++;
        }
        weekday += days;
        weekday %= 7;
        createElements(map, target);
    }
}
