//dosyasistemi\lib\donusturuculer\pdf-kucultucu.ts

import { exec } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import util from 'util';

const execPromise = util.promisify(exec);

export async function pdfKucult(
  inputBuffer: Buffer,
  kalite: 'dusuk' | 'orta' | 'yuksek' = 'orta'
): Promise<Buffer> {
  
  // Geçici dosya yolları oluştur
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdf-'));
  const inputPath = path.join(tempDir, 'input.pdf');
  const outputPath = path.join(tempDir, 'output.pdf');
  
  try {
    // Geçici dosyaya yaz
    await fs.writeFile(inputPath, inputBuffer);
    
    // Ghostscript kalite ayarları
    const kaliteAyarlari = {
      dusuk: 'screen',
      orta: 'ebook',
      yuksek: 'printer'
    };
    
    // İşletim sistemine göre Ghostscript komutunu belirle
    const isWindows = process.platform === 'win32';
    
    // Alternatif Windows komutları (yoksa dene)
    const possibleCommands = isWindows 
      ? ['gswin64c', 'gswin32c', 'gswin64', 'gswin32'] 
      : ['gs'];
    
    let success = false;
    let lastError: Error | null = null;
    let lastCommand = '';
    
    // Her komutu dene
    for (const cmd of possibleCommands) {
      try {
        lastCommand = cmd;
        const komut = `"${cmd}" -sDEVICE=pdfwrite \
          -dCompatibilityLevel=1.4 \
          -dPDFSETTINGS=/${kaliteAyarlari[kalite]} \
          -dNOPAUSE \
          -dQUIET \
          -dBATCH \
          -dDetectDuplicateImages \
          -dCompressFonts=true \
          -dSubsetFonts=true \
          -dEmbedAllFonts=true \
          -dOptimize=true \
          -dFastWebView=true \
          -sOutputFile="${outputPath}" \
          "${inputPath}"`;
        
        await execPromise(komut);
        success = true;
        break; // Başarılı olursa döngüden çık
      } catch (error) {
        // error tipini kontrol et
        if (error instanceof Error) {
          lastError = error;
        } else {
          lastError = new Error(String(error));
        }
        console.log(`Komut başarısız: ${cmd} - ${lastError.message}`);
        // Bir sonraki komutu dene
      }
    }
    
    if (!success) {
      // lastError'ı kullanarak daha detaylı hata mesajı oluştur
      const errorDetail = lastError ? `\nSon hata: ${lastError.message}` : '';
      const commandDetail = lastCommand ? `\nSon denenen komut: ${lastCommand}` : '';
      
      throw new Error(
        isWindows 
          ? `Ghostscript bulunamadı. Lütfen https://ghostscript.com adresinden Ghostscript'i kurun.${errorDetail}${commandDetail}`
          : `Ghostscript bulunamadı. Lütfen "sudo apt-get install ghostscript" ile kurun.${errorDetail}${commandDetail}`
      );
    }
    
    // Sıkıştırılmış dosyayı oku
    const compressedBuffer = await fs.readFile(outputPath);
    
    // Boyut karşılaştırması
    const eskiBoyut = (inputBuffer.length / 1024 / 1024).toFixed(2);
    const yeniBoyut = (compressedBuffer.length / 1024 / 1024).toFixed(2);
    const azalma = ((inputBuffer.length - compressedBuffer.length) / inputBuffer.length * 100).toFixed(1);
    
    console.log(`
      📄 PDF Sıkıştırma Raporu:
      📊 Kalite: ${kalite}
      📈 Önceki: ${eskiBoyut} MB
      📉 Sonraki: ${yeniBoyut} MB
      💾 Tasarruf: ${azalma}%
    `);
    
    return compressedBuffer;
    
  } catch (error: unknown) {
    console.error('Ghostscript hatası:', error);
    
    // Hata mesajını güvenli bir şekilde al
    let errorMessage = 'PDF sıkıştırma hatası';
    
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Daha anlaşılır hata mesajı
      if (errorMessage.includes('bulunamadı') || errorMessage.includes('not recognized')) {
        errorMessage = 'Ghostscript kurulu değil! PDF sıkıştırma için Ghostscript gerekli.\n' +
          'İndirme: https://ghostscript.com/releases/gsdnld.html\n' +
          'Kurulumdan sonra bilgisayarı yeniden başlatın.';
      }
    }
    
    throw new Error(errorMessage);
    
  } finally {
    // Geçici dosyaları temizle
    try {
      await fs.unlink(inputPath);
      await fs.unlink(outputPath);
      await fs.rmdir(tempDir);
    } catch (cleanupError) {
      console.warn('Temizlik hatası:', cleanupError);
    }
  }
}