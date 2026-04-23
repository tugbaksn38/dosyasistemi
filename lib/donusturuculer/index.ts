// dosyasistemi\lib\donusturuculer\index.ts

import { jpgToPdf } from "./jpgToPdf"
import { wordToPdf } from "./wordToPdf"
import { pdfToWord } from "./pdfToWord"
import { excelToPdf } from "./excelToPdf"

export const donusturuculer = {
  "jpg-to-pdf": jpgToPdf,
  "word-to-pdf": wordToPdf,
  "pdf-to-word": pdfToWord,
  "excel-to-pdf": excelToPdf
}