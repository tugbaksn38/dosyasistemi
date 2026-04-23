// C:\Users\sifre\Desktop\dosyasistemi\src\app\excel-to-pdf\page.tsx

"use client"

import { useState, useRef } from "react"

export default function ExcelToPdfPage() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("")
  
  // Progress kontrolü için bir interval referansı
  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null)

  const handleConvert = () => {
    if (!files.length) return

    setLoading(true)
    setProgress(0)
    setStatus("Dosyalar yükleniyor...")

    const formData = new FormData()
    formData.append("tip", "excel-to-pdf")
    files.forEach((f) => formData.append("files", f))

    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/donusum")
    xhr.responseType = "blob"

    // 1. GERÇEK YÜKLEME (0 - 70 arası)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        // Yüklemeyi %70'e kadar gösteriyoruz ki dönüştürme işlemine pay kalsın
        const uploadPercent = Math.round((event.loaded / event.total) * 70)
        setProgress(uploadPercent)
        
        if (uploadPercent >= 70) {
          setStatus("Excel tabloları PDF'e dönüştürülüyor (Lütfen bekleyin)...")
          startFakeProgress() // Yapay ilerlemeyi başlat
        }
      }
    }

    // 2. YAPAY İLERLEME (70 - 98 arası yavaşlatma)
    const startFakeProgress = () => {
      if (fakeProgressRef.current) return
      
      fakeProgressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 90) return prev + 1 // %90'a kadar normal hız
          if (prev < 98) return prev + 0.3 // %98'a kadar çok yavaş
          return prev // %98'da dur ve bekle
        })
      }, 500)
    }

    xhr.onload = () => {
      // İşlem bittiğinde temizle ve %100 yap
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current)
      fakeProgressRef.current = null
      
      if (xhr.status === 200) {
        setProgress(100)
        setStatus("Tamamlandı! İndiriliyor...")
        
        const blob = new Blob([xhr.response], { type: "application/pdf" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "Mega-PDF-Excel-Donusturuldu.pdf"
        document.body.appendChild(a)
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)

        // Kısa bir süre sonra loading'i kapat
        setTimeout(() => {
          setLoading(false)
          setProgress(0)
          setStatus("")
          setFiles([]) // Dosyaları temizle
        }, 1500)
      } else {
        alert("Dönüştürme işlemi sırasında bir hata oluştu.")
        setLoading(false)
      }
    }

    xhr.onerror = () => {
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current)
      alert("Sunucu hatası")
      setLoading(false)
    }

    xhr.send(formData)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] mt-8 px-4 font-sans">
      <div className="w-full max-w-2xl bg-white shadow-2xl rounded-3xl p-10 border border-gray-100">
        <h1 className="text-3xl font-bold text-center mb-6">📊 Excel → PDF</h1>
        <p className="text-center text-gray-600 mb-8">
          Excel tablolarınızı saniyeler içinde profesyonel PDF dökümanlarına dönüştürün
        </p>

        <div className="space-y-6">
          {/* Excel Seçme Alanı */}
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-green-300 rounded-2xl p-10 cursor-pointer hover:border-green-500 transition-colors bg-green-50/30 group">
            <span className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">📁</span>
            <span className="text-gray-600 font-medium">
              {files.length > 0 ? `${files.length} dosya seçildi` : "Excel dosyalarını sürükleyin veya seçin"}
            </span>
            <span className="text-xs text-gray-400 mt-2">.xls, .xlsx desteklenir</span>
            <input
              type="file"
              multiple
              accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
          </label>

          {/* Dosya Listesi */}
          {files.length > 0 && !loading && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl max-h-40 overflow-y-auto border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase mb-2">Seçilen Dosyalar</p>
              {files.map((file, index) => (
                <div key={index} className="flex justify-between items-center text-sm text-gray-600 py-1 border-b last:border-0 border-gray-200">
                  <span className="truncate pr-4">{file.name}</span>
                  <span className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleConvert}
          disabled={loading || files.length === 0}
          className="w-full mt-8 py-4 rounded-xl text-white font-bold bg-green-600 hover:bg-green-700 transition-all shadow-lg shadow-green-200 disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed transform active:scale-[0.98]"
        >
          {loading ? "İşlem Yapılıyor..." : "PDF Oluştur"}
        </button>

        {loading && (
          <div className="mt-8 space-y-3">
            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
              <div
                className="bg-green-600 h-full transition-all duration-500 ease-linear shadow-[0_0_10px_rgba(22,163,74,0.5)]"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs font-semibold text-gray-500 italic">
              <span>{status}</span>
              <span className="text-green-600 font-bold">%{Math.floor(progress)}</span>
            </div>
          </div>
        )}

        {/* Bilgi Notu */}
        <div className="mt-8 text-xs text-gray-400 text-center border-t pt-6">
          <p className="mb-1">✅ Tablo yapısı ve formüller korunur</p>
          <p>✅ Tüm sayfalar tek bir PDF dökümanında birleştirilir</p>
        </div>
      </div>
    </div>
  )
}