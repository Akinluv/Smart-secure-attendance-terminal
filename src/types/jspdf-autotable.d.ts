declare module 'jspdf-autotable' {
  import { jsPDF } from 'jspdf';
  interface AutoTableOptions {
    head?: (string[])[];
    body?: (string | number | null)[][];
    startY?: number;
    styles?: Record<string, unknown>;
    headStyles?: Record<string, unknown>;
    [key: string]: unknown;
  }
  export default function autoTable(doc: jsPDF, options: AutoTableOptions): void;
}

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: Record<string, unknown>) => void;
  }
}
