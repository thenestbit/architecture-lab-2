import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import {
  CREATE_PRINT_REQUEST,
  CREATE_PRINT_SERVICE,
  CREATE_STUDENT,
  DELETE_PRINT_REQUEST,
  DELETE_PRINT_SERVICE,
  DELETE_STUDENT,
  GET_PRINT_REQUESTS,
  GET_PRINT_SERVICES,
  GET_STUDENTS,
  UPDATE_PRINT_REQUEST,
  UPDATE_PRINT_SERVICE,
  UPDATE_STUDENT,
} from "./graphql";

type Student = {
  id: string;
  fullName: string;
  groupNumber: string;
  email: string;
  phone: string;
  createdAt: string;
};

type PrintService = {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
  createdAt: string;
};

type PrintRequestItem = {
  serviceId: string;
  quantity: number;
  priceAtRequest: number;
  service?: { name: string };
};

type PrintRequest = {
  id: string;
  studentId: string;
  student?: { fullName: string };
  items: PrintRequestItem[];
  status: string;
  total: number;
  comment?: string;
  createdAt: string;
};

const REQUEST_STATUSES = ["NEW", "IN_PROGRESS", "READY", "COMPLETED", "CANCELLED"];

function ErrorMessage({ message }: { message: string }) {
  return <div className="error">Ошибка: {message}</div>;
}

export default function App() {
  const studentsQuery = useQuery<{ students: Student[] }>(GET_STUDENTS);
  const servicesQuery = useQuery<{ printServices: PrintService[] }>(
    GET_PRINT_SERVICES
  );
  const requestsQuery = useQuery<{ printRequests: PrintRequest[] }>(
    GET_PRINT_REQUESTS
  );

  const refetchStudents = { refetchQueries: [{ query: GET_STUDENTS }] };
  const refetchServices = { refetchQueries: [{ query: GET_PRINT_SERVICES }] };
  const refetchRequests = { refetchQueries: [{ query: GET_PRINT_REQUESTS }] };

  const [createStudent] = useMutation(CREATE_STUDENT, refetchStudents);
  const [updateStudent] = useMutation(UPDATE_STUDENT, refetchStudents);
  const [deleteStudent] = useMutation(DELETE_STUDENT, refetchStudents);

  const [createPrintService] = useMutation(CREATE_PRINT_SERVICE, refetchServices);
  const [updatePrintService] = useMutation(UPDATE_PRINT_SERVICE, refetchServices);
  const [deletePrintService] = useMutation(DELETE_PRINT_SERVICE, refetchServices);

  const [createPrintRequest] = useMutation(CREATE_PRINT_REQUEST, refetchRequests);
  const [updatePrintRequest] = useMutation(UPDATE_PRINT_REQUEST, refetchRequests);
  const [deletePrintRequest] = useMutation(DELETE_PRINT_REQUEST, refetchRequests);

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  const [newStudent, setNewStudent] = useState({
    fullName: "",
    groupNumber: "",
    email: "",
    phone: "",
  });

  const [newService, setNewService] = useState({
    name: "",
    description: "",
    price: "",
    available: true,
  });

  const [newRequest, setNewRequest] = useState({
    studentId: "",
    serviceId: "",
    quantity: "1",
    comment: "",
  });

  const students = studentsQuery.data?.students ?? [];
  const services = servicesQuery.data?.printServices ?? [];
  const requests = requestsQuery.data?.printRequests ?? [];

  const selectedService = useMemo(
    () => services.find((service) => service.id === newRequest.serviceId),
    [services, newRequest.serviceId]
  );

  async function handleCreateStudent(event: FormEvent) {
    event.preventDefault();
    await createStudent({ variables: { input: newStudent } });
    setNewStudent({ fullName: "", groupNumber: "", email: "", phone: "" });
  }

  async function handleCreateService(event: FormEvent) {
    event.preventDefault();
    await createPrintService({
      variables: {
        input: {
          name: newService.name,
          description: newService.description,
          price: Number(newService.price),
          available: newService.available,
        },
      },
    });
    setNewService({ name: "", description: "", price: "", available: true });
  }

  async function handleCreateRequest(event: FormEvent) {
    event.preventDefault();
    if (!newRequest.studentId || !newRequest.serviceId || !selectedService) {
      return;
    }

    await createPrintRequest({
      variables: {
        input: {
          studentId: newRequest.studentId,
          comment: newRequest.comment || null,
          items: [
            {
              serviceId: newRequest.serviceId,
              quantity: Number(newRequest.quantity),
              priceAtRequest: selectedService.price,
            },
          ],
        },
      },
    });

    setNewRequest({ studentId: "", serviceId: "", quantity: "1", comment: "" });
  }

  return (
    <div className="container">
      <header>
        <h1>Университетская типография — GraphQL Microservices Demo</h1>
        <p>Мини-система заявок студентов на печать, сканирование, брошюровку и ламинирование.</p>
      </header>

      <section className="architecture">
        <strong>Архитектура</strong>
        <pre>{`Frontend (React + Apollo Client)
        |
        v
GraphQL Gateway :4000
   /      |       \\
  v       v        v
Students  Print     Print
:4001     Services  Requests
          :4002     :4003
            \\       /
             v     v
         JSON file storage`}</pre>
      </section>

      <div className="grid">
        <section className="card">
          <h2>Students</h2>
          {studentsQuery.loading && <div className="loading">Loading...</div>}
          {studentsQuery.error && (
            <ErrorMessage message={studentsQuery.error.message} />
          )}

          <ul className="list">
            {students.map((student) => (
              <li key={student.id}>
                <strong>{student.fullName}</strong>
                <div className="meta">
                  Группа: {student.groupNumber}
                  <br />
                  Email: {student.email}
                  <br />
                  Телефон: {student.phone}
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() =>
                      setEditingStudentId(
                        editingStudentId === student.id ? null : student.id
                      )
                    }
                  >
                    Редактировать
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => deleteStudent({ variables: { id: student.id } })}
                  >
                    Удалить
                  </button>
                </div>

                {editingStudentId === student.id && (
                  <StudentEditForm
                    student={student}
                    onSave={async (input) => {
                      await updateStudent({
                        variables: { id: student.id, input },
                      });
                      setEditingStudentId(null);
                    }}
                  />
                )}
              </li>
            ))}
          </ul>

          <form onSubmit={handleCreateStudent}>
            <strong>Новый студент</strong>
            <label>
              ФИО
              <input
                value={newStudent.fullName}
                onChange={(event) =>
                  setNewStudent({ ...newStudent, fullName: event.target.value })
                }
                required
              />
            </label>
            <label>
              Группа
              <input
                value={newStudent.groupNumber}
                onChange={(event) =>
                  setNewStudent({ ...newStudent, groupNumber: event.target.value })
                }
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={newStudent.email}
                onChange={(event) =>
                  setNewStudent({ ...newStudent, email: event.target.value })
                }
                required
              />
            </label>
            <label>
              Телефон
              <input
                value={newStudent.phone}
                onChange={(event) =>
                  setNewStudent({ ...newStudent, phone: event.target.value })
                }
                required
              />
            </label>
            <button type="submit">Создать студента</button>
          </form>
        </section>

        <section className="card">
          <h2>Print Services</h2>
          {servicesQuery.loading && <div className="loading">Loading...</div>}
          {servicesQuery.error && (
            <ErrorMessage message={servicesQuery.error.message} />
          )}

          <ul className="list">
            {services.map((service) => (
              <li key={service.id}>
                <strong>{service.name}</strong>
                <div className="meta">
                  {service.description}
                  <br />
                  Цена: {service.price} ₽ |{" "}
                  {service.available ? "Доступна" : "Недоступна"}
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() =>
                      setEditingServiceId(
                        editingServiceId === service.id ? null : service.id
                      )
                    }
                  >
                    Редактировать
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() =>
                      deletePrintService({ variables: { id: service.id } })
                    }
                  >
                    Удалить
                  </button>
                </div>

                {editingServiceId === service.id && (
                  <ServiceEditForm
                    service={service}
                    onSave={async (input) => {
                      await updatePrintService({
                        variables: { id: service.id, input },
                      });
                      setEditingServiceId(null);
                    }}
                  />
                )}
              </li>
            ))}
          </ul>

          <form onSubmit={handleCreateService}>
            <strong>Новая услуга</strong>
            <label>
              Название
              <input
                value={newService.name}
                onChange={(event) =>
                  setNewService({ ...newService, name: event.target.value })
                }
                required
              />
            </label>
            <label>
              Описание
              <textarea
                value={newService.description}
                onChange={(event) =>
                  setNewService({ ...newService, description: event.target.value })
                }
                required
              />
            </label>
            <label>
              Цена
              <input
                type="number"
                min="0"
                step="0.01"
                value={newService.price}
                onChange={(event) =>
                  setNewService({ ...newService, price: event.target.value })
                }
                required
              />
            </label>
            <label>
              Доступна
              <select
                value={newService.available ? "true" : "false"}
                onChange={(event) =>
                  setNewService({
                    ...newService,
                    available: event.target.value === "true",
                  })
                }
              >
                <option value="true">Да</option>
                <option value="false">Нет</option>
              </select>
            </label>
            <button type="submit">Создать услугу</button>
          </form>
        </section>

        <section className="card">
          <h2>Print Requests</h2>
          {requestsQuery.loading && <div className="loading">Loading...</div>}
          {requestsQuery.error && (
            <ErrorMessage message={requestsQuery.error.message} />
          )}

          <ul className="list">
            {requests.map((request) => (
              <li key={request.id}>
                <strong>
                  {request.student?.fullName ?? "Студент не найден"}
                </strong>
                <div className="meta">
                  <span className="status">{request.status}</span>
                  <br />
                  Сумма: {request.total} ₽
                  <br />
                  {request.comment && <>Комментарий: {request.comment}<br /></>}
                  Услуги:{" "}
                  {request.items
                    .map(
                      (item) =>
                        `${item.service?.name ?? item.serviceId} × ${item.quantity}`
                    )
                    .join(", ")}
                </div>
                <div className="actions">
                  <select
                    value={request.status}
                    onChange={(event) =>
                      updatePrintRequest({
                        variables: {
                          id: request.id,
                          input: { status: event.target.value },
                        },
                      })
                    }
                  >
                    {REQUEST_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="danger"
                    onClick={() =>
                      deletePrintRequest({ variables: { id: request.id } })
                    }
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleCreateRequest}>
            <strong>Новая заявка</strong>
            <label>
              Студент
              <select
                value={newRequest.studentId}
                onChange={(event) =>
                  setNewRequest({ ...newRequest, studentId: event.target.value })
                }
                required
              >
                <option value="">Выберите студента</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.fullName} ({student.groupNumber})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Услуга
              <select
                value={newRequest.serviceId}
                onChange={(event) =>
                  setNewRequest({ ...newRequest, serviceId: event.target.value })
                }
                required
              >
                <option value="">Выберите услугу</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} — {service.price} ₽
                  </option>
                ))}
              </select>
            </label>
            <label>
              Количество
              <input
                type="number"
                min="1"
                value={newRequest.quantity}
                onChange={(event) =>
                  setNewRequest({ ...newRequest, quantity: event.target.value })
                }
                required
              />
            </label>
            <label>
              Цена на момент заявки
              <input
                value={selectedService ? String(selectedService.price) : ""}
                readOnly
              />
            </label>
            <label>
              Комментарий
              <textarea
                value={newRequest.comment}
                onChange={(event) =>
                  setNewRequest({ ...newRequest, comment: event.target.value })
                }
              />
            </label>
            <button type="submit">Создать заявку</button>
          </form>
        </section>
      </div>
    </div>
  );
}

function StudentEditForm({
  student,
  onSave,
}: {
  student: Student;
  onSave: (input: Partial<Student>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    fullName: student.fullName,
    groupNumber: student.groupNumber,
    email: student.email,
    phone: student.phone,
  });

  return (
    <form
      className="edit-form"
      onSubmit={async (event) => {
        event.preventDefault();
        await onSave(form);
      }}
    >
      <label>
        ФИО
        <input
          value={form.fullName}
          onChange={(event) => setForm({ ...form, fullName: event.target.value })}
          required
        />
      </label>
      <label>
        Группа
        <input
          value={form.groupNumber}
          onChange={(event) =>
            setForm({ ...form, groupNumber: event.target.value })
          }
          required
        />
      </label>
      <label>
        Email
        <input
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          required
        />
      </label>
      <label>
        Телефон
        <input
          value={form.phone}
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
          required
        />
      </label>
      <button type="submit">Сохранить</button>
    </form>
  );
}

function ServiceEditForm({
  service,
  onSave,
}: {
  service: PrintService;
  onSave: (input: Partial<PrintService>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: service.name,
    description: service.description,
    price: String(service.price),
    available: service.available,
  });

  return (
    <form
      className="edit-form"
      onSubmit={async (event) => {
        event.preventDefault();
        await onSave({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          available: form.available,
        });
      }}
    >
      <label>
        Название
        <input
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          required
        />
      </label>
      <label>
        Описание
        <textarea
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
          required
        />
      </label>
      <label>
        Цена
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={(event) => setForm({ ...form, price: event.target.value })}
          required
        />
      </label>
      <label>
        Доступна
        <select
          value={form.available ? "true" : "false"}
          onChange={(event) =>
            setForm({ ...form, available: event.target.value === "true" })
          }
        >
          <option value="true">Да</option>
          <option value="false">Нет</option>
        </select>
      </label>
      <button type="submit">Сохранить</button>
    </form>
  );
}
