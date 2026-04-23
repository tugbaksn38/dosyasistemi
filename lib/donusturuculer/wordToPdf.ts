// C:\Users\sifre\Desktop\dosyasistemi\lib\donusturuculer\wordToPdf.ts


import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { promisify } from 'util';

const execAsync = promisify(exec);

// LibreOffice yolu (Windows için)
const LIBREOFFICE_PATH = 'C:\\Program Files\\LibreOffice\\program\\soffice.exe';

export async function wordToPdf(files: File[]): Promise<Buffer> {
  try {
    console.log('Word → PDF dönüşümü başlıyor...');
    
    // SADECE İLK DOSYAYI AL
    const file = files[0];
    
    // Geçici klasör oluştur (Girdi ve çıktı dosyaları için)
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'word-conv-'));
    
    // LibreOffice için izole kullanıcı profili klasörü oluştur
    // Bu, font çakışmalarını ve 'instance' hatalarını önler
    const userProfileDir = path.join(os.tmpdir(), `lo-profile-${Date.now()}`);

    try {
      const inputPath = path.join(tempDir, file.name);
      
      // Dosyayı geçici klasöre kaydet
      const arrayBuffer = await file.arrayBuffer();
      fs.writeFileSync(inputPath, Buffer.from(arrayBuffer));
      
      console.log(`Dosya kaydedildi: ${inputPath}`);

      // Windows yol yapısını LibreOffice'in kabul ettiği URL formatına çevir
      const profilePathUrl = `file:///${userProfileDir.replace(/\\/g, '/')}`;

      /**
       * LibreOffice Komutu Açıklaması:
       * -env:UserInstallation: Her işlem için temiz bir profil kullanarak font ve kilitlenme sorunlarını çözer.
       * --headless: Arayüzsüz mod.
       * --convert-to pdf:writer_pdf_Export: Font gömme (embedding) için en gelişmiş dışa aktarma filtresini kullanır.
       */
      const command = `"${LIBREOFFICE_PATH}" -env:UserInstallation=${profilePathUrl} --headless --convert-to pdf:writer_pdf_Export --outdir "${tempDir}" "${inputPath}"`;

      console.log('LibreOffice ile dönüştürülüyor...');
      const { stdout, stderr } = await execAsync(command);
      
      if (stderr) console.warn('LibreOffice uyarısı:', stderr);
      console.log('LibreOffice çıktısı:', stdout);

      // LibreOffice çıktı dosyasını bul (orijinal adla PDF oluşturur)
      const originalName = path.parse(file.name).name;
      const possibleOutputPath = path.join(tempDir, `${originalName}.pdf`);
      
      // Eğer beklenen isimde oluşmadıysa klasörü tara
      if (!fs.existsSync(possibleOutputPath)) {
        const dirFiles = fs.readdirSync(tempDir);
        const pdfFile = dirFiles.find(f => f.endsWith('.pdf'));
        
        if (!pdfFile) throw new Error('PDF dosyası oluşturulamadı');
        
        const pdfPath = path.join(tempDir, pdfFile);
        const pdfBuffer = fs.readFileSync(pdfPath);
        return pdfBuffer;
      }
      
      // PDF'i oku
      const pdfBuffer = fs.readFileSync(possibleOutputPath);
      console.log('PDF hazır, boyut:', pdfBuffer.length, 'bytes');
      
      return pdfBuffer;
      
    } finally {
      // TEMİZLİK: Hem geçici dosyaları hem de oluşturulan profil dizinini sil
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
        if (fs.existsSync(userProfileDir)) {
          fs.rmSync(userProfileDir, { recursive: true, force: true });
        }
        console.log('Geçici dosyalar ve profil temizlendi');
      } catch (cleanError) {
        console.warn('Temizlik sırasında hata:', cleanError);
      }
    }
    
  } catch (error) {
    console.error('Word dönüşüm hatası:', error);
    throw new Error('Word dosyası dönüştürülemedi: ' + (error as Error).message);
  }
}