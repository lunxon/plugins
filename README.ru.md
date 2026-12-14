# lunxon plugins

[English](README.md) · **Русский**

Плагины для [Claude Code](https://docs.claude.com/en/docs/claude-code): воркфлоу, скиллы и сабагенты, которые делают Claude более аккуратным инженером. Один раз добавь маркетплейс, потом ставь нужные плагины.

## Установка

В Claude Code:

```
/plugin marketplace add lunxon/plugins
/plugin install lunstack@lunxon
```

После установки перезапусти Claude Code. Через `/plugin` можно смотреть, включать, выключать и удалять плагины.

Из терминала:

```powershell
claude plugin marketplace add lunxon/plugins
claude plugin install lunstack@lunxon
```

**Обновление:** `/plugin marketplace update lunxon`, затем перезапуск. Чтобы обновляться при каждом запуске, включи auto-update для `lunxon` в `/plugin` → Marketplaces.

## Плагины

| Плагин | Что даёт | Установка |
| --- | --- | --- |
| [**lunstack**](plugins/lunstack/README.ru.md) | Строгие агентные воркфлоу: `/lun-mode` с 22 плейбуками (фичи, баги, перф, шиппинг, ночные прогоны), параллельные панели сабагентов (`/arena`, `/swarm`, `/interrogate`), понимание кода (`/how`, `/why`, `/teach`), TDD и формальная верификация, чистка текстов и 24 инженерных принципа. 59 команд. | `/plugin install lunstack@lunxon` |

## Структура репозитория

```
.claude-plugin/marketplace.json   каталог, который читает Claude Code
plugins/<name>/                   по папке на плагин: скиллы, агенты, хуки, доки
templates/                        с чего начинаются новые плагины и скиллы
scripts/                          new-plugin, new-skill, validate
```

## Как добавить своё

Новые плагины и скиллы приветствуются. В [CONTRIBUTING](CONTRIBUTING.md) (на английском) описаны архитектура, правила имён и версий и скрипты:

```powershell
node scripts/new-plugin.mjs my-plugin --description "What it does."
node scripts/new-skill.mjs my-plugin my-skill
node scripts/validate.mjs
```

## Лицензия

MIT, см. [LICENSE](LICENSE). lunstack основан на [pstack](https://github.com/cursor/plugins/tree/main/pstack).
