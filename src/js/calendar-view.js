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

// Cache de eventos organizado por ano, data, abrangência e código regional.
const data = {};
const tooltips = {};

async function holidaysCreate(target, year, code = 'bra') {
    const {scope, holidays} = await getHolidays(year, code);
    
    for(const d in holidays) {
        data[year] ??= {};
        data[year][d] ??= {};
        data[year][d][scope] ??= {};
        data[year][d][scope][code] = holidays[d];
    }

    // Recompõe os balões com todas as abrangências carregadas até agora.
    for(const d in data[year]) {
        const o = {};
        const m = {'tooltip': ['parent', 'div', [['classList', `tooltip`]]]};

        for(const s in data[year][d]) {
            m[s] = ['tooltip', 'div', [['classList', s]]];
            for(const c in data[year][d][s]) {
                for(const h of data[year][d][s][c]) {
                    target[d].classList.add(h.type);
                    m[`${s}${h.id}`] = [s, 'span', [['classList', h.type], ['textContent', h.name]]];
                }
            }
        }

        let createListeners = true
        if(tooltips[d]) {
            tooltips[d].remove();
            delete tooltips[d];
            createListeners = false;
        }
        createElements(m, o);
        tooltips[d] = o.tooltip;

        if(createListeners) {
            target[d].addEventListener('mouseenter', () => {
                target[d].append(tooltips[d]);

                tooltips[d].style.left = '50%';
                const rect = tooltips[d].getBoundingClientRect();
                const viewport = window.visualViewport;
                const right = viewport.offsetLeft + viewport.width;

                if(rect.left < 0) {
                    tooltips[d].style.left = `calc(50% + ${-rect.left}px)`;
                } else if(rect.right > right) {
                    tooltips[d].style.left = `calc(50% - ${rect.right - right}px)`;
                }
            });
            target[d].addEventListener('mouseleave', () => {
                tooltips[d].remove();
            });
        }
    }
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
    await holidaysCreate(target, year);
    await holidaysCreate(target, year, 'ro');
    await holidaysCreate(target, year, '1100205');
}
