import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const students = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    fullName: "Иванов Артём Сергеевич",
    groupNumber: "ИС-21-1",
    email: "ivanov.as@university.ru",
    phone: "+7 (912) 345-67-01",
    createdAt: "2025-09-01T09:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    fullName: "Смирнова Мария Павловна",
    groupNumber: "ПИ-22-2",
    email: "smirnova.mp@university.ru",
    phone: "+7 (912) 345-67-02",
    createdAt: "2025-09-01T09:05:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    fullName: "Кузнецов Никита Андреевич",
    groupNumber: "БИ-20-1",
    email: "kuznetsov.na@university.ru",
    phone: "+7 (912) 345-67-03",
    createdAt: "2025-09-01T09:10:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    fullName: "Волкова Анна Дмитриевна",
    groupNumber: "ЭК-23-1",
    email: "volkova.ad@university.ru",
    phone: "+7 (912) 345-67-04",
    createdAt: "2025-09-01T09:15:00.000Z",
  },
];

const printServices = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    name: "Печать А4 ч/б",
    description: "Печать документов формата А4 в чёрно-белом режиме",
    price: 5,
    available: true,
    createdAt: "2025-09-01T08:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    name: "Печать А4 цветная",
    description: "Цветная печать документов и презентаций формата А4",
    price: 15,
    available: true,
    createdAt: "2025-09-01T08:05:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    name: "Сканирование документа",
    description: "Сканирование страниц с сохранением в PDF",
    price: 10,
    available: true,
    createdAt: "2025-09-01T08:10:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    name: "Брошюровка",
    description: "Переплёт курсовой или отчёта на пружину",
    price: 120,
    available: true,
    createdAt: "2025-09-01T08:15:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    name: "Ламинирование",
    description: "Ламинирование студенческого билета или справки",
    price: 80,
    available: true,
    createdAt: "2025-09-01T08:20:00.000Z",
  },
];

const printRequests = [
  {
    id: "33333333-3333-4333-8333-333333333301",
    studentId: students[0].id,
    items: [
      {
        serviceId: printServices[0].id,
        quantity: 20,
        priceAtRequest: printServices[0].price,
      },
      {
        serviceId: printServices[3].id,
        quantity: 1,
        priceAtRequest: printServices[3].price,
      },
    ],
    status: "IN_PROGRESS",
    total: 20 * printServices[0].price + printServices[3].price,
    comment: "Курсовая работа, срочно к защите",
    createdAt: "2025-10-12T10:30:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    studentId: students[1].id,
    items: [
      {
        serviceId: printServices[1].id,
        quantity: 10,
        priceAtRequest: printServices[1].price,
      },
    ],
    status: "NEW",
    total: 10 * printServices[1].price,
    comment: "Презентация к семинару",
    createdAt: "2025-10-14T14:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333303",
    studentId: students[2].id,
    items: [
      {
        serviceId: printServices[2].id,
        quantity: 5,
        priceAtRequest: printServices[2].price,
      },
      {
        serviceId: printServices[4].id,
        quantity: 1,
        priceAtRequest: printServices[4].price,
      },
    ],
    status: "READY",
    total: 5 * printServices[2].price + printServices[4].price,
    comment: "Скан справки и ламинирование",
    createdAt: "2025-10-10T11:45:00.000Z",
  },
];

const files = [
  {
    dir: "services/students/data",
    file: "students.json",
    data: students,
  },
  {
    dir: "services/print-services/data",
    file: "printServices.json",
    data: printServices,
  },
  {
    dir: "services/print-requests/data",
    file: "printRequests.json",
    data: printRequests,
  },
];

for (const entry of files) {
  const directory = path.join(process.cwd(), entry.dir);
  mkdirSync(directory, { recursive: true });
  const filePath = path.join(directory, entry.file);
  writeFileSync(filePath, JSON.stringify(entry.data, null, 2), "utf-8");
  console.log(`Seeded ${filePath}`);
}

console.log("Seed completed successfully.");
