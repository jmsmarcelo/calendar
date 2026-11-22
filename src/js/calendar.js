import { elemCreate } from "./global.js";

const weekdayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const monthSizes = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year) {
    return (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0));
}

function daysInMonth(year, month) {
    return monthSizes[month] + (month == 1 && isLeapYear(year));
}

function dayOfYear(year, month, day) {
    let days = day + (month > 1 && isLeapYear(year));

    for(let i = 0; i < month; i++) {
        days += monthSizes[i];
    }

    return days;
}

function daysAtDate(year, month, day) {
    const previousYear = year - 1;

    return previousYear * 365
            + Math.floor(previousYear / 4)
            - Math.floor(previousYear / 100)
            + Math.floor(previousYear / 400)
            + dayOfYear(year, month, day);
}

function weekdayOfDate(year, month, day) {
    return daysAtDate(year, month, day) % 7;
}

function monthCreate(target, month) {
    elemCreate({
        ['s' + month]: ['calendar', 'section'],
        ['m' + month]: ['s' + month, 'table'],
        ['m' + month + 'th']: ['m' + month, 'tr'],
        ['m' + month + 'td']: ['m' + month + 'th', 'th', [['colSpan', '7'],['textContent', monthNames[month]]]],
    }, target);
}

function weekdayCreate(target, month) {
    const map = {['m' + month + 'thWeekday']: ['m' + month, 'tr']};
    for(let i = 0; i < 7; i++) {
        map['m' + month + 'w' + i] = [ 'm' + month + 'thWeekday', 'th', [['textContent', weekdayNames[i].slice(0, 3)]]];
    }
    elemCreate(map, target);
}

export function calendarCreate(target, year) {
    let weekday = weekdayOfDate(year, 0, 1);

    for(let i = 0; i < 12; i++) {
        monthCreate(target, i);
        weekdayCreate(target, i);

        const days = daysInMonth(year, i);
        let count = 0;
        let day = 1;
        let week = 0;
        let dayPrint;
        let dayID;
        const map = {};
        while(day <= days) {
            let weekid = 'm' + i + 'w' + week;
            map[weekid] = ['m' + i, 'tr']
            for(let j = 0; j < 7; j++) {
                if((day > 1 || j >= weekday) && day <= days) {
                    dayPrint = day;
                    dayID =  'm' + i + 'd' + day++;
                } else {
                    dayPrint = ' ';
                    dayID = i + 'c' + count++;
                }
                map[dayID] = [weekid, 'td', [['textContent', dayPrint]]];
            }
            week++;
        }
        weekday += days;
        weekday %= 7;
        elemCreate(map, target);
    }
}