// C:\Users\sifre\Desktop\dosyasistemi\lib\pdf-ayirici.ts


import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

export interface AyrilmisPdf {
  buffer: Uint8Array;
  sayfaSayisi: number;
  baslangicSayfa: number;
  bitisSayfa: number;
  boyut: number;
}

export class PdfAyirici {
  static async ayir(pdfBuffer: Buffer, mod: "boyut" | "sayfa", deger: number): Promise<AyrilmisPdf[]> {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pdf-ayir-"));
    const inputPath = path.join(tmpDir, "input.pdf");
    fs.writeFileSync(inputPath, pdfBuffer);

    const qpdfPath = "C:\\Program Files\\qpdf 12.3.2\\bin\\qpdf.exe";
    
    try {
      const output = execFileSync(qpdfPath, ["--show-npages", inputPath], { encoding: 'utf8' });
      const toplamSayfa = parseInt(output.trim());
      const parcalar: AyrilmisPdf[] = [];
      let baslangic = 0;

      while (baslangic < toplamSayfa) {
        let bitis = baslangic;

        if (mod === "sayfa") {
          bitis = Math.min(baslangic + deger - 1, toplamSayfa - 1);
        } else {
          const hedefByte = deger * 1024 * 1024;
          for (let testBitis = baslangic; testBitis < toplamSayfa; testBitis++) {
            const testOutput = path.join(tmpDir, `test.pdf`);
            execFileSync(qpdfPath, [inputPath, "--pages", inputPath, `${baslangic + 1}-${testBitis + 1}`, "--", testOutput]);
            const size = fs.statSync(testOutput).size;
            fs.unlinkSync(testOutput);
            if (size <= hedefByte) { bitis = testBitis; } else { break; }
            if (testBitis === toplamSayfa - 1) break;
          }
        }

        const finalOutput = path.join(tmpDir, `parca-${baslangic}.pdf`);
        execFileSync(qpdfPath, [inputPath, "--pages", inputPath, `${baslangic + 1}-${bitis + 1}`, "--", finalOutput]);
        
        const fileBuffer = fs.readFileSync(finalOutput);
        parcalar.push({
          buffer: new Uint8Array(fileBuffer),
          sayfaSayisi: bitis - baslangic + 1,
          baslangicSayfa: baslangic,
          bitisSayfa: bitis,
          boyut: fileBuffer.length,
        });
        baslangic = bitis + 1;
      }
      return parcalar;
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    }
  }
}





// çalışıyor bir önceki
// lib/pdf-ayirici.ts
/*
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

export interface AyrilmisPdf {
  buffer: Uint8Array;  // Buffer yerine Uint8Array
  sayfaSayisi: number;
  baslangicSayfa: number;
  bitisSayfa: number;
  boyut: number;
}

export class PdfAyirici {
  static async ayir(pdfBuffer: Buffer, hedefBoyutMB: number = 10): Promise<AyrilmisPdf[]> {
    console.log("PDF ayırma başladı, hedef boyut:", hedefBoyutMB, "MB");
    
    const hedefByte = hedefBoyutMB * 1024 * 1024;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pdf-ayir-"));
    console.log("Geçici dizin oluşturuldu:", tmpDir);
    
    const inputPath = path.join(tmpDir, "input.pdf");
    fs.writeFileSync(inputPath, pdfBuffer);
    console.log("PDF geçici dosyaya yazıldı, boyut:", pdfBuffer.length);

    // qpdf yolu - tam yol kullanıyoruz
    const qpdfPath = "C:\\Program Files\\qpdf 12.3.2\\bin\\qpdf.exe";
    
    // Yolun var olduğunu kontrol et
    if (!fs.existsSync(qpdfPath)) {
      throw new Error(`qpdf bulunamadı: ${qpdfPath}`);
    }
    
    console.log("qpdf yolu:", qpdfPath);

    try {
      // Toplam sayfa sayısını al
      console.log("Sayfa sayısı alınıyor...");
      
      const output = execFileSync(qpdfPath, ["--show-npages", inputPath], { 
        encoding: 'utf8',
        timeout: 30000
      });
      
      const toplamSayfa = parseInt(output.trim());
      console.log("Toplam sayfa sayısı:", toplamSayfa);

      if (isNaN(toplamSayfa) || toplamSayfa <= 0) {
        throw new Error("Geçersiz sayfa sayısı");
      }

      const parcalar: AyrilmisPdf[] = [];
      let baslangicSayfa = 0;

      while (baslangicSayfa < toplamSayfa) {
        console.log(`Parça ${parcalar.length + 1} işleniyor, başlangıç sayfa: ${baslangicSayfa + 1}`);
        
        let enUygunBitis = baslangicSayfa;
        let enUygunBoyut = 0;
        
        // Sayfa sayısını kademeli olarak artır
        for (let testBitis = baslangicSayfa; testBitis < toplamSayfa; testBitis++) {
          const testOutput = path.join(tmpDir, `test-${baslangicSayfa}-${testBitis}.pdf`);
          
          try {
            execFileSync(qpdfPath, [
              inputPath,
              "--pages",
              inputPath,
              `${baslangicSayfa + 1}-${testBitis + 1}`,
              "--",
              testOutput
            ], { timeout: 30000 });

            const size = fs.statSync(testOutput).size;
            
            // Test dosyasını sil
            try { fs.unlinkSync(testOutput); } catch {}
            
            if (size <= hedefByte) {
              enUygunBitis = testBitis;
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              enUygunBoyut = size;
            } else {
              break;
            }
            
            if (testBitis === toplamSayfa - 1) {
              break;
            }
          } catch (error) {
            console.error("Test sayfası oluşturma hatası:", error);
            break;
          }
        }

        // Son parçayı oluştur
        const finalOutput = path.join(tmpDir, `parca-${baslangicSayfa + 1}-${enUygunBitis + 1}.pdf`);
        console.log(`Parça oluşturuluyor: sayfa ${baslangicSayfa + 1}-${enUygunBitis + 1}`);
        
        execFileSync(qpdfPath, [
          inputPath,
          "--pages",
          inputPath,
          `${baslangicSayfa + 1}-${enUygunBitis + 1}`,
          "--",
          finalOutput
        ], { timeout: 30000 });

        // Buffer oku ve Uint8Array'e çevir
        const fileBuffer = fs.readFileSync(finalOutput);
        const uint8Array = new Uint8Array(fileBuffer);
        const sayfaSayisi = enUygunBitis - baslangicSayfa + 1;
        
        console.log(`Parça oluşturuldu: ${sayfaSayisi} sayfa, ${(uint8Array.length / 1024 / 1024).toFixed(2)} MB`);

        parcalar.push({
          buffer: uint8Array,  // Uint8Array olarak kaydet
          sayfaSayisi,
          baslangicSayfa,
          bitisSayfa: enUygunBitis,
          boyut: uint8Array.length,
        });

        baslangicSayfa = enUygunBitis + 1;
      }

      console.log(`Toplam ${parcalar.length} parça oluşturuldu`);
      return parcalar;

    } catch (error) {
      console.error("PDF ayırma hatası:", error);
      throw error;
    } finally {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
        console.log("Geçici dosyalar temizlendi");
      } catch (cleanupError) {
        console.error("Geçici dosyalar temizlenirken hata:", cleanupError);
      }
    }
  }
}

*/