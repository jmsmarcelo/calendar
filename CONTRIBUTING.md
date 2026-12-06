# Como adicionar feriados e eventos

Este guia explica como incluir dados nos arquivos JSON. Nomes e descrições são exibidos ao usuário em português. Identificadores e valores usados pela lógica ficam em inglês.

## Arquivos de localização

Os arquivos de localização são objetos JSON que associam códigos a nomes:

- `data/bra-state.json`: sigla estadual em letras minúsculas para nome do estado. Exemplo: `"ro": "Rondônia"`.
- `data/bra-{uf}-municipal.json`: código IBGE de sete dígitos para nome do município. Exemplo: `"1100205": "Porto Velho"` em `data/bra-ro-municipal.json`.

Para adicionar uma UF, inclua sua sigla e nome em `bra-state.json` e crie `data/bra-{uf}.json` como um array de eventos. Para disponibilizar municípios, crie `data/bra-{uf}-municipal.json` e um arquivo de eventos para cada código municipal: `data/bra-{uf}-{codigo-ibge}.json`.

Os códigos de UF usados nos nomes dos arquivos e pelos controles devem ser minúsculos. O código municipal deve conter sete dígitos.

## Arquivos de eventos

Use estes caminhos:

| Abrangência | Arquivo de eventos |
| --- | --- |
| Nacional | `data/bra.json` |
| Estadual | `data/bra-{uf}.json`, por exemplo `data/bra-ro.json` |
| Municipal | `data/bra-{uf}-{codigo-ibge}.json`, por exemplo `data/bra-ro-1100205.json` |

Cada arquivo contém um array JSON de eventos. Um evento tem os dados de exibição em `info` e a regra de data em `date_rule`:

```json
{
  "info": {
    "id": "new-years-day",
    "name": "Confraternização Universal",
    "description": "Celebração do início do ano.",
    "type": "holiday"
  },
  "date_rule": {
    "type": "fixed",
    "date": "01-01"
  }
}
```

Campos de `info`:

- `id`: identificador estável em inglês e `kebab-case`, como `good-friday`. ~~Use o mesmo `id` para o mesmo evento em diferentes abrangências, para permitir a consolidação futura.~~ Eventos distintos na mesma data devem ter IDs diferentes.
- `name`: nome exibido no calendário, em português.
- `description`: descrição em português; use `""` se não houver descrição.
- `type`: classificação independente da regra de data. Use `holiday`, `optional` ou `commemorative`.

Não escreva no JSON a data calculada. A aplicação calcula a data com base em `date_rule` e agrupa os eventos em uma chave de célula, por exemplo `m0d1`.

## Regras de data

### Data fixa (`fixed`)

Use `MM-DD`, sempre com dois dígitos para mês e dia:

```json
"date_rule": {
  "type": "fixed",
  "date": "04-21"
}
```

Esse exemplo representa 21 de abril.

### Deslocamento da Páscoa (`easter_offset`)

Use um deslocamento inteiro em dias: negativo para uma data anterior à Páscoa, zero para a própria Páscoa e positivo para uma data posterior.

```json
"date_rule": {
  "type": "easter_offset",
  "offset": -2
}
```

Esse exemplo representa a sexta-feira anterior à Páscoa.

### Ocorrência de dia da semana (`weekday`)

Informe o mês, o dia da semana e a ocorrência:

```json
"date_rule": {
  "type": "weekday",
  "month": 5,
  "weekday": 0,
  "occurrence": 2
}
```

- `month`: número de `1` a `12` (`1` = janeiro, `12` = dezembro).
- `weekday`: índice de `0` a `6` (`0` = domingo, `6` = sábado).
- `occurrence`: valor positivo conta do início do mês; valor negativo conta de trás para frente. `2` é a segunda ocorrência e `-1` é a última. Não use `0`.

O exemplo representa o segundo domingo de maio.

## Conferência antes de contribuir

1. Coloque os dados no arquivo da abrangência correta e use o código esperado nos nomes dos arquivos.
2. Mantenha os arquivos de localização como objetos JSON e os arquivos de eventos como arrays JSON.
3. Confira a sintaxe JSON: aspas duplas nas chaves e strings, vírgulas entre entradas e sem vírgula após a última.
4. Use os valores documentados para `type` e `date_rule.type`.
5. Preserve eventos existentes. Eventos distintos na mesma data devem ser objetos separados, com IDs próprios.
6. ~~Conserve o mesmo ID para o mesmo evento em diferentes abrangências;~~ a consolidação por ID e precedência ainda está em desenvolvimento.
