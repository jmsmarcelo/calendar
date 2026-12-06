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

// Preferências de abrangência e nomes selecionados persistidas entre visitas.
const state = JSON.parse(localStorage.getItem('state')) ?? {
    "scopes": {
        "national": "bra",
        "state": null,
        "municipal": null
    },
    "info": {
        "year": null,
        "state": null,
        "municipal": null
    }
};

async function createTooltip(target, key) {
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
    if(created) {
        target[key].classList.add('hidden');
        createElements(m, tooltip, target[key]);
        const rect = tooltip['tooltip'].getBoundingClientRect();
        const viewport = window.visualViewport;
        const right = viewport.offsetLeft + viewport.width;

        // Ajusta o balão horizontalmente para mantê-lo dentro da área visível.
        if(rect.left < 0) {
            tooltip['tooltip'].style.left = `calc(50% + ${-rect.left}px)`;
        } else if(rect.right > right) {
            tooltip['tooltip'].style.left = `calc(50% - ${rect.right - right}px)`;
        }
        target[key].classList.remove('hidden');
    }
    return created;
}

async function loadHolidays(target, code = 'bra') {
    if(code === null) return;

    // Mantém cada ano e código em cache para evitar novos fetches durante a seleção.
    data[state.info.year] ??= {};
    data[state.info.year][code] ??= await getHolidays(state.info.year, code);

    for(const kd in data[state.info.year][code]) {
        for(const h of data[state.info.year][code][kd]) {
            target[kd].classList.add(h.type);
        }
    }
}
async function cleanHolidays(target) {
    for(const s in state.scopes) {
        const code = state.scopes[s];
        const holidays = data[state.info.year]?.[code] ?? {};

        for(const kd in holidays) {
            for(const h of holidays[kd]) {
                target[kd].classList.remove(h.type);
            }
        }
    }
}

function setToday(target) {
    const today = new Date();
    if(state.info.year !== today.getFullYear()) return;
    target[`m${today.getMonth()}d${today.getDate()}`].classList.add('today');
    target[`s${today.getMonth()}`].scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

let dataSetState = null;
const dataSetMunicipal = {};

export async function controlCreate(target) {
    state.info.year = new Date().getFullYear();

    await createElements({
        'nav': ['header', 'nav'],
        'info': ['nav', 'section'],
        'infoYear': ['info', 'span'],
        'set': ['nav', 'section'],
        'setState': ['set', 'select'],
        'optState': ['setState', 'option']
    }, target);

    target.infoYear.textContent = state.info.year;

    dataSetMunicipal[state.info.year] ??= {};

    const o = {'setState': target['setState']};
    target.setState.onfocus = async () => {
        const res = await fetch(`data/${state.scopes.national}-state.json`);
        if(!res.ok) throw new Error(res.status);
        dataSetState = await res.json();
        
        const m = {};
        for(const s in dataSetState) {
            m[`opt${state.scopes.national}-${s}`] = ['setState', 'option', [['value', `${state.scopes.national}-${s}`], ['textContent', dataSetState[s]]]];
        }

        await createElements(m, o);

        if(target.optState.textContent !== 'ESTADOS') {
            target.optState.remove();
        }

        target.setState.onfocus = null;
    }

    target.setState.onchange = async () => {
        await createMunicipal(target);
        target.optState.remove();

        await setState(target);

        target.setState.onchange = async () => {
            await cleanHolidays(target);

            state.scopes.municipal = null;
            state.info.municipal = null;

            await loadHolidays(target);

            await setState(target);

            target.setMunicipal.textContent = '';
            target.setMunicipal.append(target.optMunicipal);
            target.optMunicipal.textContent = 'MUNICÍPIOS';
            target.optMunicipal.value = '';
        };
    }

    target.optState.textContent = state.info.state ?? 'ESTADOS';
    target.optState.value = state.scopes.state ?? '';
    
    if(target.optState.textContent !== 'ESTADOS') {
        await createMunicipal(target);
        target.optMunicipal.textContent = state.info.municipal ?? 'MUNICÍPIOS';
        target.optMunicipal.value = state.scopes.municipal ?? '';
    }
}

async function setState(target) {
    const selected = target.setState.selectedOptions[0];

    state.info.state = selected?.textContent ?? null;
    state.scopes.state = selected?.value || null;

    await loadHolidays(target, state.scopes.state);
    
    localStorage.setItem('state', JSON.stringify(state));
}

async function createMunicipal(target) {
    await createElements({
            'setMunicipal': ['set', 'select'],
            'optMunicipal': ['setMunicipal', 'option', [['value', ''], ['textContent', 'MUNICÍPIOS']]]
    }, target);

    target.setMunicipal.onfocus = async () => {
        await loadMunicipal(target);

        if(target.optMunicipal.textContent !== 'MUNICÍPIOS') {
            target.optMunicipal.remove();
        }

        target.setMunicipal.onfocus = null;
    }

    target.setMunicipal.onchange = async () => {
        target.optMunicipal.remove();

        await setMunicipal(target);
        target.setMunicipal.onchange = async () => await setMunicipal(target);
    }
}

async function loadMunicipal(target) {
    const o = {'setMunicipal': target.setMunicipal};
    const m = {};
    const k = `${state.scopes.state}-municipal`;
    if(!dataSetMunicipal[state.info.year]?.[k]) {
        const res = await fetch(`data/${k}.json`);
        if(!res.ok) throw new Error(res.status);

        dataSetMunicipal[state.info.year][k] = await res.json();
    }
    for(const km in dataSetMunicipal[state.info.year]?.[k] ?? {}) {
        m[`opt${state.scopes.state}-${km}`] = ['setMunicipal', 'option', [['value', `${state.scopes.state}-${km}`], ['textContent', dataSetMunicipal[state.info.year][k][km]]]];
    }
    await createElements(m, o);
}

async function setMunicipal(target) {
    const selected = target.setMunicipal.selectedOptions[0];

    state.info.municipal = selected?.textContent ?? null;
    state.scopes.municipal = selected?.value || null;
    await loadHolidays(target, state.scopes.municipal);
    localStorage.setItem('state', JSON.stringify(state));
}

export async function calendarCreate(target) {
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
                            createTooltip(target, d);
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
        await createElements(map, target);
    }
    setToday(target);
    await loadHolidays(target);

    if(state.scopes.state) await loadHolidays(target, state.scopes.state);
    if(state.scopes.municipal) await loadHolidays(target, state.scopes.municipal);
}
