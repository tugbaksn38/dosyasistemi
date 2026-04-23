// C:\Users\sifre\Desktop\dosyasistemi\src\app\api\pdf-ayir-api\route.ts


import { NextRequest, NextResponse } from "next/server";
import { PdfAyirici } from "../../../../lib/pdf-ayirici";
import JSZip from "jszip";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const pdfFile = formData.get("pdf") as File;
    const mod = (formData.get("mod") as "boyut" | "sayfa") || "boyut";
    const degerStr = formData.get("deger") as string;
    const deger = parseInt(degerStr) || (mod === "boyut" ? 10 : 1);

    if (!pdfFile || pdfFile.type !== "application/pdf") {
      return NextResponse.json({ error: "Geçerli bir PDF dosyası seçilmedi" }, { status: 400 });
    }

    const pdfAdi = pdfFile.name.replace(/\.pdf$/i, "");
    const arrayBuffer = await pdfFile.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);

    // PDF parçalama işlemini başlat
    const parcalar = await PdfAyirici.ayir(pdfBuffer, mod, deger);

    const zip = new JSZip();
    parcalar.forEach((p, i) => {
      const dosyaAdi = `parca-${i + 1}_sayfa-${p.baslangicSayfa + 1}-${p.bitisSayfa + 1}.pdf`;
      // Uint8Array'i güvenle ZIP'e ekle
      zip.file(dosyaAdi, p.buffer);
    });

    // ZIP verisini Uint8Array olarak oluştur
    const finalZipUint8 = await zip.generateAsync({ 
      type: "uint8array", 
      compression: "DEFLATE",
      compressionOptions: { level: 9 }
    });

    // TypeScript hatasını önlemek ve belleği korumak için ReadableStream kullanıyoruz
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(finalZipUint8);
        controller.close();
      },
    });

    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="ayrilmis-${pdfAdi}.zip"`,
        "Content-Length": finalZipUint8.byteLength.toString(),
      }
    });

  } catch (err) {
    console.error("API HATASI:", err);
    return NextResponse.json(
      { 
        error: "PDF ayırma işlemi sırasında bir hata oluştu",
        details: err instanceof Error ? err.message : "Bilinmeyen hata"
      },
      { status: 500 }
    );
  }
}