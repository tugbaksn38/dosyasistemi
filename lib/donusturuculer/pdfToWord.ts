// dosyasistemi\lib\donusturuculer\pdfToWord.ts

// "C:\Users\sifre\AppData\Local\Programs\Python\Python313" --version
/* # Proje kök dizininde (dosyasistemi/)
cd C:\Users\sifre\Desktop\dosyasistemi\dosyasistemi

# Sanal ortam oluştur
python -m venv venv

# Sanal ortamı aktifleştir (Windows)
venv\Scripts\activate

# Gerekli paketleri yükle
pip install pdf2docx flask flask-cors python-magic
*/

// C:\Users\sifre\Desktop\dosyasistemi\lib\donusturuculer\pdfToWord.ts
export async function pdfToWord(files: File[]): Promise<Buffer> {
  try {
    console.log('PDF → Word dönüşümü başlıyor (pdf2docx)...');
    
    if (!files || files.length === 0) {
      throw new Error('Dosya bulunamadı');
    }

    const file = files[0];
    
    // FormData oluştur
    const formData = new FormData();
    formData.append('file', file);
    
    // Python worker'a istek at (timeout ekle)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 saniye timeout
    
    const response = await fetch('http://127.0.0.1:5001/convert/pdf-to-word', {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      let errorMessage = 'Dönüşüm başarısız';
      try {
        // Body’yi sadece bir kez oku
        const text = await response.text();
        try {
          const errorData = JSON.parse(text);
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = text || errorMessage;
        }
      } catch {
        // Okuma sırasında hata olursa ignore
      }
      throw new Error(errorMessage);
    }
    
    // Word dosyasını buffer olarak al
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    console.log('Word dosyası hazır, boyut:', buffer.length, 'bytes');
    
    if (buffer.length === 0) {
      throw new Error('Dönüştürülen dosya boş');
    }
    
    return buffer;
    
  } catch (error) {
    console.error('PDF → Word hatası:', error);
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Dönüşüm zaman aşımına uğradı (30 saniye)');
      }
      if (error.message.includes('fetch failed')) {
        throw new Error("Python worker çalışmıyor. Lütfen python_worker/app.py'yi başlatın.");
      }
    }
    
    throw new Error('PDF Word\'e dönüştürülemedi: ' + (error as Error).message);
  }
}