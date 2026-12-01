const weekdayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// Os índices de mês e dia da semana começam em zero.
const monthSizes = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function getMonthName(month) {
    return monthNames[month];
}
export function getWeekdayName(weekday) {
    return weekdayNames[weekday];
}

function isLeapYear(year) {
    return (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0));
}

export function daysInMonth(year, month) {
    return monthSizes[month] + (month == 1 && isLeapYear(year));
}

export function dayOfYear(year, month, day) {
    let days = day + (month > 1 && isLeapYear(year));

    for(let i = 0; i < month; i++) {
        days += monthSizes[i];
    }

    return days;
}

// Converte um ordinal de dia iniciado em 1 para [índice do mês, dia do mês].
export function dateFromDayOfYear(year, day) {
    let month = 0;
    while(day > daysInMonth(year, month)) day -= daysInMonth(year, month++);
    
    return [month, day];
}

// Converte uma data em quantidade de dias desde o início do calendário gregoriano.
export function daysAtDate(year, month, day) {
    const previousYear = year - 1;

    return previousYear * 365
            + Math.floor(previousYear / 4)
            - Math.floor(previousYear / 100)
            + Math.floor(previousYear / 400)
            + dayOfYear(year, month, day);
}

// Retorna 0 para domingo até 6 para sábado.
export function weekdayOfDate(year, month, day) {
    return daysAtDate(year, month, day) % 7;
}
