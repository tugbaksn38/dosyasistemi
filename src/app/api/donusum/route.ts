// C:\Users\sifre\Desktop\dosyasistemi\src\app\api\donusum\route.ts

import { NextRequest, NextResponse } from "next/server";
import { donusturuculer } from "../../../../lib/donusturuculer";

const contentTypes: Record<string, { type: string; ext: string }> = {
  "word-to-pdf": { type: "application/pdf", ext: "pdf" },
  "jpg-to-pdf": { type: "application/pdf", ext: "pdf" },
  "pdf-to-word": { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ext: "docx" },
  "excel-to-pdf": { type: "application/pdf", ext: "pdf" },
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const tip = formData.get("tip") as string;
    const files = formData.getAll("files") as File[];

    if (!tip || !files.length) {
      return NextResponse.json({ hata: "Eksik parametre" }, { status: 400 });
    }

    const donusturucu = donusturuculer[tip as keyof typeof donusturuculer];
    if (!donusturucu) {
      return NextResponse.json({ hata: "Geçersiz dönüşüm tipi" }, { status: 400 });
    }

    const buffer = await donusturucu(files);
    const meta = contentTypes[tip] || { type: "application/octet-stream", ext: "bin" };

    // Türkçe karakter hatasını önlemek için dosya adını temizle ve encode et
    const originalName = files[0].name.replace(/\.[^/.]+$/, "");
    const safeFilename = encodeURIComponent(originalName);

    // Buffer'ı Uint8Array'e çevirerek göndermek en güvenli yoldur
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": meta.type,
        "Content-Disposition": `attachment; filename*=UTF-8''${safeFilename}.${meta.ext}`,
      },
    });
  } catch (error) {
    console.error("API dönüşüm hatası:", error);
    return NextResponse.json(
      { hata: error instanceof Error ? error.message : "Dönüşüm başarısız" },
      { status: 500 }
    );
  }
}