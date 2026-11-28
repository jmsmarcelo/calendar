# Como adicionar feriados e eventos

Este guia explica como incluir eventos nos arquivos JSON do calendário. Os nomes e as descrições são exibidos ao usuário e devem ficar em português. Os identificadores e os valores usados pela lógica devem seguir os padrões em inglês descritos abaixo.

## Escolha o arquivo

Adicione cada evento ao arquivo correspondente à sua abrangência:

| Abrangência | Arquivo |
| --- | --- |
| Nacional | `data/national.json` |
| Estadual | `data/state/{uf}.json`, usando a sigla em letras minúsculas, por exemplo `data/state/ro.json` |
| Municipal | `data/municipal/{codigo-ibge}.json`, usando o código IBGE de sete dígitos, por exemplo `data/municipal/1100205.json` |

Se o arquivo estadual ou municipal ainda não existir, crie-o como um array JSON. A pasta e o arquivo devem seguir os caminhos acima.

## Formato de um evento

Cada arquivo contém um array de eventos. Cada evento tem os dados apresentados ao usuário em `info` e a regra de cálculo em `date_rule`:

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

- `id`: identificador estável, único para o mesmo evento em todas as abrangências. Use inglês e `kebab-case`, por exemplo `good-friday`. O mesmo evento nacional, estadual ou municipal deve conservar o mesmo `id` para permitir a consolidação futura.
- `name`: nome exibido no calendário, em português.
- `description`: descrição exibida ao usuário. Use uma string vazia (`""`) se não houver descrição.
- `type`: classificação do evento. Os valores aceitos são `holiday`, `optional` e `commemorative`. Essa classificação é independente da regra de data.

Não adicione `info.date` ao JSON. O programa calcula essa propriedade a partir de `date_rule`.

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

- `month`: mês de `1` a `12` (`1` = janeiro, `12` = dezembro). A aplicação converte esse valor para o índice interno.
- `weekday`: índice do dia da semana (`0` = domingo, `6` = sábado).
- `occurrence`: positivo conta a partir do início do mês; negativo conta a partir do fim. Por exemplo, `2` significa a segunda ocorrência e `-1`, a última. Não use `0`.

O exemplo representa o segundo domingo de maio. A data calculada é guardada internamente como `[4, 10]`, isto é, índice `4` (maio) e dia `10`.

## Adicionar o evento ao arquivo

Inclua o objeto no array, separando-o dos demais por vírgula. Não deixe vírgula depois do último evento. Preserve os eventos existentes e use um `id` próprio para cada evento diferente, mesmo quando dois eventos ocorrerem na mesma data.

Antes de concluir, confira se:

1. O arquivo corresponde à abrangência e usa o código correto.
2. O JSON é válido e todas as chaves e strings usam aspas duplas.
3. `type` e `date_rule.type` usam um dos valores documentados.
4. O mês, o dia da semana e o formato da data seguem os índices e formatos deste guia.
5. O mesmo evento conserva o mesmo `id` nos arquivos de diferentes abrangências.
