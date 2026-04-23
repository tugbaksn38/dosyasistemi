// C:\Users\sifre\Desktop\dosyasistemi\lib\donusturuculer\jpgToPdf.ts


import { jsPDF } from "jspdf";
import sharp from 'sharp';

export async function jpgToPdf(files: File[]): Promise<Buffer> {
  const pdf = new jsPDF();
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    try {
      // Sharp ile EXIF orientation'ı otomatik düzelt
      // .rotate() parametresiz kullanılırsa EXIF'ten orientation'ı okur
      const rotatedBuffer = await sharp(buffer)
        .rotate() // EXIF orientation'a göre otomatik döndürür
        .jpeg({
          quality: 90,
          mozjpeg: true, // Daha iyi sıkıştırma
        })
        .toBuffer();
      
      // Buffer'ı base64'e çevir
      const base64 = rotatedBuffer.toString('base64');
      const imgData = `data:image/jpeg;base64,${base64}`;
      
      // Yeni sayfa (ilk dosya için sayfa zaten var)
      if (i !== 0) {
        pdf.addPage();
      }
      
      // Resmi sayfaya ekle
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      
    } catch (error) {
      console.error(`Resim ${i + 1} işlenirken hata:`, error);
      
      // Hata durumunda orijinal resmi dene (düzeltmesiz)
      const base64 = buffer.toString('base64');
      const imgData = `data:image/jpeg;base64,${base64}`;
      
      if (i !== 0) {
        pdf.addPage();
      }
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    }
  }
  
  // PDF'i buffer olarak döndür
  const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));
  return pdfBuffer;
}