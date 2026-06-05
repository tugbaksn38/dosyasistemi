// C:\Users\sifre\Desktop\dosyasistemi\src\app\api\pdf-kucult\route.ts


import { NextRequest, NextResponse } from 'next/server';
import { pdfKucult } from '../../../../lib/donusturuculer/pdf-kucultucu';

// Kalite tipini tanımla
type KaliteTipi = 'dusuk' | 'orta' | 'yuksek';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('pdf') as File;
    const kalite = (formData.get('kalite') as string) || 'orta';
    
    if (!file) {
      return NextResponse.json(
        { hata: 'PDF dosyası gerekli' },
        { status: 400 }
      );
    }

    // Dosyayı buffer'a çevir
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Kalite parametresini tip güvenli hale getir
    const gecerliKalite: KaliteTipi = 
      kalite === 'dusuk' || kalite === 'orta' || kalite === 'yuksek' 
        ? kalite 
        : 'orta';
    
    // PDF'i sıkıştır
    const compressedBuffer = await pdfKucult(buffer, gecerliKalite);
    
    // Boyut hesaplamaları
    const eskiBoyutMB = (buffer.length / (1024 * 1024)).toFixed(2);
    const yeniBoyutMB = (compressedBuffer.length / (1024 * 1024)).toFixed(2);
    const tasarruf = ((buffer.length - compressedBuffer.length) / buffer.length * 100).toFixed(1);
    
    console.log(`✨ PDF başarıyla sıkıştırıldı: ${tasarruf}% tasarruf`);

    // Buffer'ı Uint8Array'e çevir (BodyInit ile uyumlu)
    const uint8Array = new Uint8Array(compressedBuffer);
    
    // Response oluştur
    const response = new NextResponse(uint8Array, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="kucultulmus-${file.name}"`,
        'X-Eski-Boyut': `${eskiBoyutMB} MB`,
        'X-Yeni-Boyut': `${yeniBoyutMB} MB`,
        'X-Tasarruf': encodeURIComponent(`%${tasarruf} daha küçük`),
        
        // KRİTİK BOOTSTRAP/CLIENT UYUMU:
        // Tarayıcının XMLHttpRequest (XHR) veya fetch ile bu özel header'ları okuyabilmesi için izin veriyoruz.
        'Access-Control-Expose-Headers': 'X-Eski-Boyut, X-Yeni-Boyut, X-Tasarruf, Content-Disposition'
      }
    });

    return response;

  } catch (error: unknown) {
    console.error('API hatası:', error);
    
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'PDF sıkıştırılamadı';
      
    return NextResponse.json(
      { hata: errorMessage },
      { status: 500 }
    );
  }
}

/*
import { NextRequest, NextResponse } from 'next/server';
import { pdfSikistir } from '@/lib/donusturuculer/pdf-sikistirici';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('pdf') as File;
    const kalite = (formData.get('kalite') as string) || 'orta';
    
    if (!file) {
      return NextResponse.json(
        { hata: 'PDF dosyası gerekli' },
        { status: 400 }
      );
    }

    // Dosyayı buffer'a çevir
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // PDF'i sıkıştır (GERÇEK SIKIŞTIRMA)
    const compressedBuffer = await pdfSikistir(buffer, kalite as any);
    
    // Boyut hesaplamaları
    const eskiBoyutMB = (buffer.length / (1024 * 1024)).toFixed(2);
    const yeniBoyutMB = (compressedBuffer.length / (1024 * 1024)).toFixed(2);
    const tasarruf = ((buffer.length - compressedBuffer.length) / buffer.length * 100).toFixed(1);
    
    console.log(`✨ PDF başarıyla sıkıştırıldı: ${tasarruf}% tasarruf`);

    // Response oluştur
    const response = new NextResponse(compressedBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="sikistirilmis-${file.name}"`,
        'X-Eski-Boyut': `${eskiBoyutMB} MB`,
        'X-Yeni-Boyut': `${yeniBoyutMB} MB`,
        'X-Tasarruf': `%${tasarruf} daha küçük`
      }
    });

    return response;

  } catch (error) {
    console.error('API hatası:', error);
    return NextResponse.json(
      { hata: error instanceof Error ? error.message : 'PDF sıkıştırılamadı' },
      { status: 500 }
    );
  }
}

// Dosya boyutu limitini artır (10MB -> 50MB)
export const config = {
  api: {
    bodyParser: false,
    responseLimit: '50mb',
  },
};
*/