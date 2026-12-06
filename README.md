# Calendar BR

Calendário brasileiro mensal feito com HTML, CSS e JavaScript nativos. O projeto é estático: não usa servidor próprio, API ou banco de dados.

**Acesse o calendário:** [jmsmarcelo.github.io/calendar-br](https://jmsmarcelo.github.io/calendar-br/)

## Estrutura

```text
data/
├── bra.json
├── bra-state.json
├── bra-ro.json
├── bra-ro-municipal.json
└── bra-ro-1100205.json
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

- `main.js` cria o cabeçalho, o calendário e os controles de localização.
- `calendar.js` contém cálculos de datas e nomes de meses e dias da semana.
- `calendar-view.js` monta as tabelas, carrega progressivamente as abrangências e cria os balões.
- `calendar-holidays.js` carrega os eventos de um arquivo JSON e calcula suas datas.
- `global.js` contém `createElements()`, helper para criar e anexar elementos HTML.
- `bra.json` contém eventos nacionais; `bra-state.json` lista estados; `bra-ro.json` contém eventos estaduais de Rondônia; `bra-ro-municipal.json` lista seus municípios; `bra-ro-1100205.json` contém eventos de Porto Velho.

## Execução

Use um servidor HTTP estático para desenvolvimento local. O navegador carrega os módulos JavaScript e os arquivos JSON com `fetch()`, o que não funciona de forma confiável ao abrir o HTML diretamente por `file://`.

## Calendário e controles

O calendário usa o ano atual. Os índices internos de mês começam em zero (`0` = janeiro, `11` = dezembro); os índices de dia da semana também começam em zero (`0` = domingo, `6` = sábado).

As chaves do objeto de referências seguem estes padrões:

- `m0`: tabela de janeiro.
- `m0w0`: primeira linha de datas de janeiro.
- `m0d1`: célula de 1º de janeiro.
- `hm0w0`: célula de domingo no cabeçalho de janeiro.
- `m0c1`, `m0c2` etc.: células vazias para completar as semanas.

Os controles carregam os dados conforme necessário: a lista de estados é carregada ao abrir o seletor; os feriados estaduais, ao selecionar um estado; a lista de municípios, ao abrir o seletor municipal; e os feriados municipais, ao selecionar um município. A seleção e os nomes ficam salvos no `localStorage`, na chave `state`.

## Códigos e arquivos de dados

`getHolidays(year, code)` usa o código para formar o caminho `data/{code}.json`:

- `bra`: eventos nacionais em `data/bra.json`.
- `bra-state`: lista de UFs e nomes em `data/bra-state.json`.
- `bra-{uf}`: eventos do estado, com UF em letras minúsculas, por exemplo `bra-ro`.
- `bra-{uf}-municipal`: lista de municípios daquele estado, por exemplo `bra-ro-municipal`.
- `bra-{uf}-{codigo-ibge}`: eventos do município, por exemplo `bra-ro-1100205`.

Cada arquivo de eventos contém um array com objetos `info` e `date_rule`. O módulo calcula a data e agrupa os eventos em chaves de célula, como `m0d1`. A classificação do evento é `holiday`, `optional` ou `commemorative`; a abrangência é `national`, `state` ou `municipal`. Os balões mostram os nomes dos eventos e os dois selos, e aparecem ao passar o mouse sobre um dia marcado.

A consolidação de eventos com o mesmo `id` e a precedência municipal > estadual > nacional ainda não estão implementadas.

O formato dos eventos e as instruções para adicionar dados estão em [CONTRIBUTING.md](CONTRIBUTING.md).
