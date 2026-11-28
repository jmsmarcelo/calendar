# Calendar BR

Calendário brasileiro mensal, feito com HTML, CSS e JavaScript nativos. O projeto é estático: não usa servidor próprio, API ou banco de dados.

## Estrutura

```text
data/
└── national.json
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

- `main.js` cria o elemento principal e inicia a montagem do calendário.
- `calendar.js` contém cálculos e nomes de meses e dias da semana.
- `calendar-view.js` cria as tabelas mensais e suas células.
- `calendar-holidays.js` carrega os dados JSON e calcula as datas conforme as regras.
- `global.js` contém `createElements()`, helper usado para criar e anexar elementos HTML.
- `data/` guarda os dados dos eventos. Atualmente, há um arquivo nacional; as pastas estadual e municipal podem ser adicionadas conforme esses dados forem criados.

## Execução

Para desenvolvimento local, abra o projeto por um servidor HTTP estático, pois o navegador precisa carregar os arquivos JSON com `fetch()` e módulos JavaScript não funcionam de forma confiável abrindo o HTML diretamente com `file://`.

## Calendário

O calendário é calculado para o ano recebido por `calendarCreate(target, year)`. Os índices de mês começam em zero (`0` = janeiro e `11` = dezembro). Os dias da semana também começam em zero (`0` = domingo e `6` = sábado).

As chaves guardadas no objeto `target` permitem acessar elementos diretamente:

- `m0`: tabela de janeiro.
- `m0w0`: primeira linha de datas de janeiro.
- `m0d1`: célula de 1º de janeiro.
- `hm0w0`: cabeçalho de domingo de janeiro.
- `m0c1`, `m0c2` etc.: células vazias usadas para completar as semanas.

As linhas do cabeçalho dos dias da semana têm uma chave própria, como `m0thWeekday`.

## Dados de feriados

`getHolidays(year, code)` carrega os dados de uma abrangência:

- `code` omitido ou `null`: dados nacionais em `data/national.json`.
- Código estadual: sigla de duas letras minúsculas, por exemplo `ro`, em `data/state/ro.json`.
- Código municipal: código IBGE de sete dígitos, em `data/municipal/1100205.json`.

Cada entrada JSON contém `info`, com os dados apresentados ao usuário, e `date_rule`, com a regra de cálculo. Os tipos de regra previstos são:

- `fixed`: data fixa no formato `MM-DD`.
- `easter_offset`: deslocamento em dias em relação à Páscoa; por exemplo, `-2` para dois dias antes.
- `weekday`: ocorrência de um dia da semana em um mês. No JSON, `month` vai de `1` (janeiro) a `12` (dezembro); a aplicação converte para índice interno de `0` a `11`. `weekday` usa domingo como zero, e `occurrence` positivo conta do início do mês enquanto valores negativos contam do fim.

Depois de calcular a data, o módulo acrescenta `info.date` como `[monthIndex, day]`. A função retorna um objeto com `scope` e a lista `holidays`.

Os feriados são associados às células pela chave do mês e do dia. A cor da data indica o tipo prioritário; o balão lista todos os eventos daquele dia com um selo de classificação e aparece ao passar o mouse ou ao focar a data pelo teclado.

Exemplo de evento:

```json
{
  "info": {
    "id": "new-years-day",
    "name": "Confraternização Universal",
    "description": "",
    "type": "holiday"
  },
  "date_rule": {
    "type": "fixed",
    "date": "01-01"
  }
}
```

`type` classifica o evento (`holiday`, `optional` ou `commemorative`) independentemente da regra usada para calcular sua data. O `id` deve ser estável e único para permitir consolidar eventos de diferentes abrangências no futuro.
