import { weekdayOfDate, daysInMonth, dayOfYear, dateFromDayOfYear } from "./calendar.js";

let easterDate;

export async function getHolidays(year, code = 'bra') {
    let path = 'data/';
    const event = {holidays: []};

    if(typeof easterDate === 'undefined' || easterDate[0] !== year) {
        easterDate = calculateEaster(year);
    }

    if(code === 'bra') {
        event.scope = 'national';
        path += 'national.json';
    } else if(/^[a-z]{2}$/.test(code)) {
        event.scope = 'state';
        path += `state/${code}.json`;
    } else if(/^\d{7}$/.test(code)) {
        event.scope = 'municipal';
        path += `municipal/${code}.json`;
    } else {
        return Promise.reject('Invalid region code');
    }

    try {
        const r = await fetch(path);
        if(r.status >= 400) {
            return Promise.reject(r.status);
        }
        let date;
        for(const holiday of await r.json()) {
            if(holiday.date_rule.type === 'fixed') {
                date = holiday.date_rule.date.split('-').map(Number);
                date[0]--;
            } else if(holiday.date_rule.type === 'easter_offset') {
                date = dateFromDayOfYear(year, easterDate[3] + holiday.date_rule.offset);
            } else if(holiday.date_rule.type === 'weekday') {
                date = [
                    holiday.date_rule.month - 1,
                    calculateWeekday(year, holiday.date_rule.month - 1, holiday.date_rule.weekday, holiday.date_rule.occurrence)
                ];
            }
            // Agrupa eventos que caem na mesma célula do calendário.
            const key = `m${date[0]}d${date[1]}`;
            if(event.holidays[key]) {
                event.holidays[key].push(holiday.info);
            } else {
                event.holidays[key] = [holiday.info];
            }
        }
        return event;
    } catch(err) {
        return Promise.reject(err);
    }
}

// Calcula a data da Páscoa no calendário gregoriano.
function calculateEaster(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);

    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;

    return [year, month, day, dayOfYear(year, month - 1, day)];
}

// occurrence positivo conta do início do mês; negativo conta de trás para frente.
function calculateWeekday(year, month, weekday, occurrence) {
    const firstWeekday = weekdayOfDate(year, month, 1);
    
    let day;

    if(occurrence > 0) {
        day = 1 + (weekday - firstWeekday + 7) % 7;
        day += 7 * (occurrence - 1);
    } else {
        const lastDay = daysInMonth(year, month);
        const lastWeekday = (firstWeekday + lastDay - 1) % 7;

        day = lastDay - (lastWeekday - weekday + 7) % 7;
        day += 7 * (occurrence + 1);
    }

    return day;
}
