# Como adicionar feriados e eventos

Este guia explica como incluir eventos nos arquivos JSON do calendário. Nomes e descrições são exibidos ao usuário em português. Identificadores e valores usados pela lógica devem seguir os padrões em inglês.

## Escolha o arquivo

Adicione o evento ao arquivo da abrangência correspondente:

| Abrangência | Código usado pela aplicação | Arquivo |
| --- | --- | --- |
| Nacional | `bra` | `data/national.json` |
| Estadual | Sigla em letras minúsculas, por exemplo `ro` | `data/state/ro.json` |
| Municipal | Código IBGE de sete dígitos, por exemplo `1100205` | `data/municipal/1100205.json` |

Se o arquivo estadual ou municipal ainda não existir, crie-o como um array JSON. Mantenha os arquivos nas pastas indicadas.

## Formato de um evento

Cada arquivo contém um array de eventos. Cada evento tem os dados de exibição em `info` e a regra de cálculo em `date_rule`:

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

- `id`: identificador estável em inglês e `kebab-case`, por exemplo `good-friday`. Use o mesmo `id` para o mesmo evento em diferentes abrangências, para permitir a consolidação futura. Eventos distintos na mesma data devem ter identificadores distintos.
- `name`: nome exibido no calendário, em português.
- `description`: descrição em português; use `""` se não houver descrição.
- `type`: classificação do evento. Os valores aceitos são `holiday`, `optional` e `commemorative`. A classificação é independente da regra de data.

Não adicione uma data calculada ao JSON. A aplicação calcula a data com base em `date_rule` e agrupa eventos pela chave do dia, como `m0d1`.

## Regras de data

### Data fixa (`fixed`)

Use `MM-DD`, com mês e dia preenchidos com dois dígitos:

```json
"date_rule": {
  "type": "fixed",
  "date": "04-21"
}
```

Esse exemplo representa 21 de abril.

### Deslocamento da Páscoa (`easter_offset`)

Use um número inteiro de dias em relação à Páscoa: negativo para datas anteriores, zero para a própria Páscoa e positivo para datas posteriores.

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

- `month`: número do mês de `1` a `12` (`1` = janeiro, `12` = dezembro).
- `weekday`: índice do dia da semana (`0` = domingo, `6` = sábado).
- `occurrence`: valor positivo conta do início do mês; valor negativo conta de trás para frente. Por exemplo, `2` é a segunda ocorrência e `-1` é a última. Não use `0`.

O exemplo representa o segundo domingo de maio.

## Adicionar o evento ao arquivo

Inclua o objeto no array, separando-o dos demais por vírgula e sem vírgula após o último evento. Preserve os eventos existentes. Eventos diferentes que ocorram na mesma data devem ser mantidos como objetos separados.

Antes de concluir, confira se:

1. O arquivo corresponde à abrangência e usa o código correto.
2. O JSON é válido e todas as chaves e strings usam aspas duplas.
3. `type` e `date_rule.type` usam os valores documentados.
4. A regra da data segue os formatos e índices deste guia.
5. O mesmo evento mantém seu `id` entre abrangências, e eventos diferentes têm `id`s diferentes.
