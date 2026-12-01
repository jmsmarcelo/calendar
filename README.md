# Calendar BR

Calendário brasileiro mensal, feito com HTML, CSS e JavaScript nativos. O projeto é estático: não usa servidor próprio, API ou banco de dados.

## Estrutura

```text
data/
├── national.json
├── state/
│   └── ro.json
└── municipal/
    └── 1100205.json
src/
├── css/
│   └── main.css
└── js/
    ├── calendar-holidays.js
    ├── calendar-view.js
    ├── calendar.js
    ├── global.js
    └── main.js
```

- `main.js` inicia o calendário para o ano atual.
- `calendar.js` contém cálculos de datas e nomes de meses e dias da semana.
- `calendar-view.js` cria as tabelas mensais e monta os balões com os eventos carregados.
- `calendar-holidays.js` carrega os JSON e calcula as datas dos eventos.
- `global.js` contém `createElements()`, helper para criar e anexar elementos HTML.
- `data/national.json` contém os eventos nacionais; `data/state/` e `data/municipal/` guardam os arquivos regionais.

## Execução

Para desenvolvimento local, abra o projeto por um servidor HTTP estático. O navegador precisa carregar os arquivos JSON com `fetch()`, e módulos JavaScript não funcionam de forma confiável abrindo o HTML diretamente com `file://`.

## Calendário e referências aos elementos

O calendário é calculado para o ano recebido por `calendarCreate(target, year)`. Os índices internos de mês começam em zero (`0` = janeiro e `11` = dezembro); os índices de dia da semana também começam em zero (`0` = domingo e `6` = sábado).

As chaves guardadas em `target` permitem localizar os elementos:

- `m0`: tabela de janeiro.
- `m0w0`: primeira linha de datas de janeiro.
- `m0d1`: célula de 1º de janeiro.
- `hm0w0`: cabeçalho de domingo de janeiro.
- `m0c1`, `m0c2` etc.: células vazias usadas para completar as semanas.

Os cabeçalhos de cada tabela têm uma linha própria, como `m0thWeekday`.

## Carregamento dos eventos

`getHolidays(year, code)` recebe o ano e o código da abrangência:

- `bra`: nacional, em `data/national.json`.
- Sigla estadual em letras minúsculas, como `ro`, em `data/state/ro.json`.
- Código IBGE municipal de sete dígitos, como `1100205`, em `data/municipal/1100205.json`.

Atualmente, `calendar-view.js` carrega os dados nacionais, de Rondônia e de Porto Velho em sequência. A seleção dessas abrangências ainda está definida no código, sem controles na interface.

Os feriados são agrupados por ano, data, abrangência e código regional. Os balões apresentam os eventos separados por abrangência, com um selo de classificação (`holiday`, `optional` ou `commemorative`) e outro de abrangência (`national`, `state` ou `municipal`). A cor do dia segue a ordem definida pelas regras CSS: feriado, facultativo e comemorativo. O balão é exibido ao passar o mouse sobre a data.

A consolidação de eventos repetidos pelo `id` e a precedência municipal > estadual > nacional ainda não estão implementadas.

## Formato dos dados

Cada arquivo JSON contém um array de eventos. Um evento tem os dados de exibição em `info` e a regra de cálculo em `date_rule`. O formato completo e as instruções para adicionar eventos estão em [CONTRIBUTING.md](CONTRIBUTING.md).

O JSON usa `month` de `1` a `12` na regra `weekday`; a aplicação converte para o índice interno de `0` a `11`. Após o cálculo, eventos são agrupados em chaves como `m0d1`, correspondentes ao padrão usado nas células do calendário.
