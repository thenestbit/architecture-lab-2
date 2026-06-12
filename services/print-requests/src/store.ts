import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export type PrintRequestStatus =
  | "NEW"
  | "IN_PROGRESS"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface PrintRequestItem {
  serviceId: string;
  quantity: number;
  priceAtRequest: number;
}

export interface PrintRequest {
  id: string;
  studentId: string;
  items: PrintRequestItem[];
  status: PrintRequestStatus;
  total: number;
  comment?: string;
  createdAt: string;
}

const dataFile = path.join(
  process.cwd(),
  "services/print-requests/data/printRequests.json"
);

function readAll(): PrintRequest[] {
  return JSON.parse(readFileSync(dataFile, "utf-8")) as PrintRequest[];
}

function writeAll(requests: PrintRequest[]): void {
  writeFileSync(dataFile, JSON.stringify(requests, null, 2), "utf-8");
}

export function getPrintRequests(): PrintRequest[] {
  return readAll();
}

export function getPrintRequest(id: string): PrintRequest | undefined {
  return readAll().find((request) => request.id === id);
}

export function createPrintRequest(
  input: Omit<PrintRequest, "id" | "createdAt" | "total" | "status"> & {
    status?: PrintRequestStatus;
  }
): PrintRequest {
  const requests = readAll();
  const total = input.items.reduce(
    (sum, item) => sum + item.priceAtRequest * item.quantity,
    0
  );

  const request: PrintRequest = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: input.status ?? "NEW",
    total,
    studentId: input.studentId,
    items: input.items,
    comment: input.comment,
  };

  requests.push(request);
  writeAll(requests);
  return request;
}

export function updatePrintRequest(
  id: string,
  input: Partial<
    Pick<PrintRequest, "status" | "comment" | "studentId" | "items">
  >
): PrintRequest | null {
  const requests = readAll();
  const index = requests.findIndex((request) => request.id === id);
  if (index === -1) {
    return null;
  }

  const updated: PrintRequest = {
    ...requests[index],
    ...input,
  };

  if (input.items) {
    updated.total = input.items.reduce(
      (sum, item) => sum + item.priceAtRequest * item.quantity,
      0
    );
  }

  requests[index] = updated;
  writeAll(requests);
  return updated;
}

export function deletePrintRequest(id: string): boolean {
  const requests = readAll();
  const nextRequests = requests.filter((request) => request.id !== id);
  if (nextRequests.length === requests.length) {
    return false;
  }

  writeAll(nextRequests);
  return true;
}
