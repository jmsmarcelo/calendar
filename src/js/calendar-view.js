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

// Cache de eventos organizado por ano e código regional.
const data = {};
let tooltip = {};
const state = {
    'scopes': {
        'national': 'bra',
        'state': null,
        'municipal': null
    },
    info: {
        'year': 2026,
        'state': null,
        'municipal': null
    }
};

function createTooltip(target, key) {
    let created = false;
    const m = {'tooltip': [key, 'div', [['classList', 'tooltip']]]};
    for(const s in state.scopes) {
        const code = state.scopes[s];
        if(!code || data[state.info.year]?.[code]?.[key] === undefined) continue;
        m[`${key}${s}`] = ['tooltip', 'div', [['classList', s]]];
        for(const h of data[state.info.year][code][key]) {
            m[`${key}${s}${h.id}`] = [`${key}${s}`, 'span', [['classList', h.type], ['textContent', h.name]]];
            created ||= true;
        }
    }
    if(created) createElements(m, tooltip, target[key]);
    return created;
}

async function loadHolidays(target, code = 'bra') {
    data[state.info.year] ??= {};
    data[state.info.year][code] ??= await getHolidays(state.info.year, code);

    for(const kd in data[state.info.year][code]) {
        for(const h of data[state.info.year][code][kd]) {
            target[kd].classList.add(h.type);
        }
    }
}
function cleanHolidays(target) {
    for(const s in state.scopes) {
        const code = state.scopes[s];
        for(const kd in data[state.info.year][code]) {
            for(const h of data[state.info.year][code][kd]) {
                target[kd].classList.remove(h.type);
            }
        }
    }
}

function setToday(target) {
    const today = new Date();
    if(state.info.year !== today.getFullYear()) return;
    const key = `m${today.getMonth()}d${today.getDate()}`;
    target[key].classList.add('today');
}

export async function calendarCreate(target) {
    target.infoYear.textContent = state.info.year ??= new Date().getFullYear();

    let weekday = weekdayOfDate(state.info.year, 0, 1);

    for(let monthIdx = 0; monthIdx < 12; monthIdx++) {
        monthCreate(target, monthIdx);
        weekdayCreate(target, monthIdx);

        const days = daysInMonth(state.info.year, monthIdx);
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
                const d = dayId;
                map[dayId] = [
                    weekId, 'td', [
                        ['textContent', dayPrint],
                        ['onmouseenter', () => {
                            if(createTooltip(target, d)) {

                                // corrigir posição do balão
                                
                                tooltip['tooltip'].style.left = '50%';
                                const rect = tooltip['tooltip'].getBoundingClientRect();
                                const viewport = window.visualViewport;
                                const right = viewport.offsetLeft + viewport.width;

                                if(rect.left < 0) {
                                    tooltip['tooltip'].style.left = `calc(50% + ${-rect.left}px)`;
                                } else if(rect.right > right) {
                                    tooltip['tooltip'].style.left = `calc(50% - ${rect.right - right}px)`;
                                }
                            }
                        }],
                        ['onmouseleave', () => {
                            tooltip['tooltip']?.remove();
                            tooltip = {};
                        }]
                    ]
                ];
            }
            wId++;
        }
        weekday += days;
        weekday %= 7;
        createElements(map, target);
    }
    setToday(target);
    await loadHolidays(target);
    state.scopes.state = 'bra-ro';
    await loadHolidays(target, 'bra-ro');
    state.scopes.municipal = 'bra-ro-1100205';
    await loadHolidays(target, 'bra-ro-1100205');
}
