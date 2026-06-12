import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export interface PrintService {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
  createdAt: string;
}

const dataFile = path.join(
  process.cwd(),
  "services/print-services/data/printServices.json"
);

function readAll(): PrintService[] {
  return JSON.parse(readFileSync(dataFile, "utf-8")) as PrintService[];
}

function writeAll(services: PrintService[]): void {
  writeFileSync(dataFile, JSON.stringify(services, null, 2), "utf-8");
}

export function getPrintServices(): PrintService[] {
  return readAll();
}

export function getPrintService(id: string): PrintService | undefined {
  return readAll().find((service) => service.id === id);
}

export function createPrintService(
  input: Omit<PrintService, "id" | "createdAt">
): PrintService {
  const services = readAll();
  const service: PrintService = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  };
  services.push(service);
  writeAll(services);
  return service;
}

export function updatePrintService(
  id: string,
  input: Partial<Omit<PrintService, "id" | "createdAt">>
): PrintService | null {
  const services = readAll();
  const index = services.findIndex((service) => service.id === id);
  if (index === -1) {
    return null;
  }

  services[index] = { ...services[index], ...input };
  writeAll(services);
  return services[index];
}

export function deletePrintService(id: string): boolean {
  const services = readAll();
  const nextServices = services.filter((service) => service.id !== id);
  if (nextServices.length === services.length) {
    return false;
  }

  writeAll(nextServices);
  return true;
}
