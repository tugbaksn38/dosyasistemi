// C:\Users\sifre\Desktop\dosyasistemi\lib\donusturuculer\excelToPdf.ts


import { exec } from "child_process";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { promisify } from "util";

const execPromise = promisify(exec);

export async function excelToPdf(files: File[]): Promise<Buffer> {
  if (!files || files.length === 0) throw new Error("Dosya seçilmedi");

  const file = files[0];
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "excel-donusum-"));
  
  // Boşluklu dosya adları için geçici bir güvenli isim kullanabiliriz
  const safeInputName = "input" + path.extname(file.name);
  const inputPath = path.join(tempDir, safeInputName);

  try {
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(inputPath, Buffer.from(arrayBuffer));

    // LibreOffice tam yolu. Lütfen bu yolun doğruluğundan emin olun.
    const sofficePath = `C:\\Program Files\\LibreOffice\\program\\soffice.exe`;
    
    // Komutu tırnaklarla düzgünce sarmala
    const command = `"${sofficePath}" --headless --convert-to pdf --outdir "${tempDir}" "${inputPath}"`;

    await execPromise(command);

    const pdfFileName = "input.pdf";
    const pdfPath = path.join(tempDir, pdfFileName);

    await fs.access(pdfPath);
    const pdfBuffer = await fs.readFile(pdfPath);

    // Temizlik
    await fs.rm(tempDir, { recursive: true, force: true });

    return pdfBuffer;
  } catch (error) {
    try { await fs.rm(tempDir, { recursive: true, force: true }); } catch {}
    console.error("Excel to PDF hatası:", error);
    throw new Error("Excel PDF'e dönüştürülemedi. LibreOffice yolunu kontrol edin.");
  }
}