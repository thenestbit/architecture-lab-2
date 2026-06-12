import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export interface Student {
  id: string;
  fullName: string;
  groupNumber: string;
  email: string;
  phone: string;
  createdAt: string;
}

const dataFile = path.join(process.cwd(), "services/students/data/students.json");

function readAll(): Student[] {
  return JSON.parse(readFileSync(dataFile, "utf-8")) as Student[];
}

function writeAll(students: Student[]): void {
  writeFileSync(dataFile, JSON.stringify(students, null, 2), "utf-8");
}

export function getStudents(): Student[] {
  return readAll();
}

export function getStudent(id: string): Student | undefined {
  return readAll().find((student) => student.id === id);
}

export function createStudent(
  input: Omit<Student, "id" | "createdAt">
): Student {
  const students = readAll();
  const student: Student = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  };
  students.push(student);
  writeAll(students);
  return student;
}

export function updateStudent(
  id: string,
  input: Partial<Omit<Student, "id" | "createdAt">>
): Student | null {
  const students = readAll();
  const index = students.findIndex((student) => student.id === id);
  if (index === -1) {
    return null;
  }

  students[index] = { ...students[index], ...input };
  writeAll(students);
  return students[index];
}

export function deleteStudent(id: string): boolean {
  const students = readAll();
  const nextStudents = students.filter((student) => student.id !== id);
  if (nextStudents.length === students.length) {
    return false;
  }

  writeAll(nextStudents);
  return true;
}
