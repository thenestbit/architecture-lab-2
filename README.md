# Университетская типография

Лабораторная по теме «Разработка микросервисной архитектуры с GraphQL»

## Что это вообще

Небольшой учебный проект, где показано как работают микросервисы с GraphQL. Фронт ходит в один Gateway, а тот уже разбирается куда отправить запрос. Данные лежат в обычных JSON-файлах, без баз данных

## Приложение

Сделана мини-система заявок в университетскую типографию. Студенты могут заказать печать, сканирование, брошюровку, ламинирование и тд

На фронте есть CRUD для трёх сущностей:
- студенты
- услуги типографии
- заявки (привязаны к студенту и услугам через GraphQL Federation)

## Архитектура

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│                    Apollo Client → :5173                     │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP
                             ▼
┌─────────────────────────────────────────────────────────────┐
│              GraphQL Gateway (Apollo Gateway)                │
│                      http://localhost:4000/graphql           │
└───────┬─────────────────────┬─────────────────────┬─────────┘
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐   ┌─────────────────┐   ┌──────────────────┐
│   Students    │   │ Print Services  │   │  Print Requests  │
│    :4001      │   │     :4002       │   │      :4003       │
└───────┬───────┘   └────────┬────────┘   └────────┬─────────┘
        │                    │                     │
        ▼                    ▼                     ▼
 students.json      printServices.json      printRequests.json
```

## Микросервисы

| Сервис | Порт | GraphQL | Где лежат данные |
|--------|------|---------|------------------|
| Students | 4001 | http://localhost:4001/graphql | `services/students/data/students.json` |
| Print Services | 4002 | http://localhost:4002/graphql | `services/print-services/data/printServices.json` |
| Print Requests | 4003 | http://localhost:4003/graphql | `services/print-requests/data/printRequests.json` |
| Gateway | 4000 | http://localhost:4000/graphql | нет, он только маршрутизирует |

## GraphQL Federation

Коротко: несколько отдельных GraphQL-сервисов склеиваются в одну общую схему

- **Students** отвечает за `Student @key(fields: "id")`
- **Print Services** за `PrintService @key(fields: "id")`
- **Print Requests** за `PrintRequest`, а на студента и услугу ссылается через `{ __typename, id }`

Gateway сам собирает суперграф и кидает запросы в нужный сервис. Например `printRequest.student.fullName` прилетает из Students, а `item.service.name` из Print Services. Выглядит как один API, хотя данные в разных местах

## Как поставить

```bash
npm install
```

## Заполнить тестовыми данными

```bash
npm run seed
```

Там 4 студента, 5 услуг и 3 заявки

## Как запустить

```bash
npm run dev
```

Поднимутся все три микросервиса, gateway и фронт

## Куда заходить

| Что | URL |
|-----|-----|
| Frontend | http://localhost:5173 |
| Gateway GraphQL | http://localhost:4000/graphql |
| Students | http://localhost:4001/graphql |
| Print Services | http://localhost:4002/graphql |
| Print Requests | http://localhost:4003/graphql |

Ссылка на демонстрацию работы: https://drive.google.com/file/d/1pLSk9sBibJ3TBUgVvOZNLCwGdVa0MaaZ/view?usp=sharing

Выполнили работу:

- Тихонова Марина Сергеевна, 414262
- Шарапов Иван Дмитриевич, 389871
- Шевченко Семён Олегович, 409886