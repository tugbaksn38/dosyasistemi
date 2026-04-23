// dosyasistemi\app\pdf-ayir\page.tsx
"use client"
import { useState, useRef } from "react"

export default function PdfAyirPage() {
  const [file, setFile] = useState<File | null>(null)
  const [mod, setMod] = useState<"boyut" | "sayfa">("boyut")
  const [deger, setDeger] = useState(10)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("")
  
  // İlerleme kontrolü için interval referansı
  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null)

  const handleAyir = () => {
    if (!file) return
    
    // Temizlik ve Başlatma
    if (fakeProgressRef.current) clearInterval(fakeProgressRef.current)
    setLoading(true)
    setProgress(0)
    setStatus("Dosya yükleniyor...")

    const formData = new FormData()
    formData.append("pdf", file)
    formData.append("mod", mod)
    formData.append("deger", deger.toString())

    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/pdf-ayir-api")
    xhr.responseType = "blob"

    // 1. GERÇEK YÜKLEME TAKİBİ (%0 - %70)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const uploadPercent = Math.round((e.loaded / e.total) * 70)
        setProgress(uploadPercent)
        
        if (uploadPercent >= 70) {
          setStatus("Sunucu PDF'i parçalara ayırıyor (Lütfen bekleyin)...")
          startFakeProgress() // Yapay ilerlemeyi başlat
        }
      }
    }

    // 2. YAPAY İLERLEME (%70 - %98 arası dinamik yavaşlatma)
    const startFakeProgress = () => {
      if (fakeProgressRef.current) return
      
      fakeProgressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 85) return prev + 1      // %85'e kadar normal hız
          if (prev < 95) return prev + 0.3    // %95'e kadar yavaş
          if (prev < 98) return prev + 0.1    // %98'e kadar çok yavaş
          return prev                         // %98'de dur ve yanıt bekle
        })
      }, 400) // Her 400ms'de bir güncelle
    }
    
    xhr.onload = () => {
      // İşlem bittiğinde interval'i temizle
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current)
      fakeProgressRef.current = null
      
      if (xhr.status === 200) {
        setProgress(100)
        setStatus("İşlem tamamlandı! İndiriliyor...")
        
        const blob = new Blob([xhr.response], { type: "application/zip" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `ayrilmis-${file.name.replace(".pdf", "")}.zip`
        document.body.appendChild(a)
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)

        // Kullanıcının başarıyı görmesi için kısa bir bekleme
        setTimeout(() => {
          setLoading(false)
          setProgress(0)
          setStatus("")
        }, 1500)
      } else {
        alert("İşlem sırasında bir hata oluştu.")
        setLoading(false)
      }
    }

    xhr.onerror = () => {
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current)
      alert("Bağlantı hatası oluştu.")
      setLoading(false)
    }

    xhr.send(formData)
  }

  return (
    <div className="flex items-center justify-center min-h-[85vh] p-4 bg-gray-50/50">
      <div className="w-full max-w-5xl bg-white shadow-2xl rounded-[2.5rem] overflow-hidden border border-gray-100 flex flex-col md:flex-row min-h-150 font-sans">
        
        {/* SOL: DOSYA YÜKLEME */}
        <div className="w-full md:w-1/2 p-10 bg-indigo-50/30 border-r border-gray-100 flex flex-col justify-center">
          <h2 className="text-2xl font-bold mb-2 text-gray-800">1. Dosyanı Seç</h2>
          <p className="text-sm text-gray-500 mb-8 font-medium italic">Ayırmak istediğin orijinal PDF dosyasını yükle</p>
          
          <label className="flex flex-col items-center justify-center h-80 border-3 border-dashed border-indigo-200 rounded-4xl cursor-pointer hover:border-indigo-400 hover:bg-white transition-all group bg-gray-50/50 relative overflow-hidden">
            <div className="flex flex-col items-center z-10">
                <span className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">📄</span>
                <span className="text-gray-600 font-bold px-6 text-center">
                {file ? file.name : "PDF Dosyasını Buraya Bırak"}
                </span>
                <span className="text-xs text-gray-400 mt-2">veya tıklayarak seç</span>
            </div>
            <input type="file" accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          
          {file && !loading && (
            <div className="mt-6 p-4 bg-white rounded-2xl shadow-sm border border-indigo-100 flex justify-between items-center animate-in fade-in slide-in-from-bottom-2">
              <span className="text-xs font-bold text-indigo-600 truncate max-w-50">{file.name}</span>
              <span className="text-xs font-black text-indigo-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
            </div>
          )}
        </div>

        {/* SAĞ: AYARLAR */}
        <div className="w-full md:w-1/2 p-10 flex flex-col justify-between bg-white">
          <div>
            <h2 className="text-2xl font-bold mb-2 text-gray-800">2. Ayırma Şekli</h2>
            <p className="text-sm text-gray-500 mb-8 font-medium italic">Parçaların nasıl bölüneceğine karar ver</p>
            
            <div className="flex gap-3 p-1.5 bg-gray-100 rounded-2xl mb-10">
              <button 
                onClick={() => {setMod("boyut"); setDeger(10)}}
                className={`flex-1 py-4 rounded-xl text-sm font-black transition-all ${mod === "boyut" ? "bg-white shadow-lg text-indigo-600 scale-[1.02]" : "text-gray-400 hover:text-gray-600"}`}
              >
                📏 BOYUT (MB)
              </button>
              <button 
                onClick={() => {setMod("sayfa"); setDeger(1)}}
                className={`flex-1 py-4 rounded-xl text-sm font-black transition-all ${mod === "sayfa" ? "bg-white shadow-lg text-indigo-600 scale-[1.02]" : "text-gray-400 hover:text-gray-600"}`}
              >
                📄 SAYFA SAYISI
              </button>
            </div>

            <div className="space-y-6 bg-gray-50 p-6 rounded-3xl border border-gray-100 shadow-inner">
              <div className="flex justify-between items-end">
                <label className="text-xs font-black text-gray-400 uppercase tracking-wider">
                  {mod === "boyut" ? "Hedef Dosya Boyutu" : "Bölünecek Sayfa Aralığı"}
                </label>
                <span className="text-3xl font-black text-indigo-600 leading-none">
                    {deger} <span className="text-sm text-indigo-300">{mod === "boyut" ? "MB" : "SAYFA"}</span>
                </span>
              </div>
              <input 
                type="range" min="1" max={mod === "boyut" ? "100" : "500"} value={deger}
                onChange={(e) => setDeger(parseInt(e.target.value))}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="p-3 bg-indigo-100/50 rounded-xl text-[11px] text-indigo-700 leading-relaxed font-medium">
                {mod === "boyut" 
                  ? "💡 Her bir parça yaklaşık seçtiğiniz MB değerini geçmeyecek şekilde otomatik hesaplanır." 
                  : `💡 PDF'iniz her ${deger} sayfada bir bölünerek ayrı dosyalara dönüştürülür.`}
              </div>
            </div>
          </div>

          <div className="mt-12">
            <button
              onClick={handleAyir}
              disabled={loading || !file}
              className="w-full py-6 rounded-3xl text-white font-black text-xl bg-indigo-600 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:bg-gray-200 disabled:shadow-none transform active:scale-95 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin text-2xl">⏳</span>
                  İşleniyor...
                </>
              ) : "HEMEN AYIR VE İNDİR"}
            </button>

            {loading && (
              <div className="mt-8 animate-in fade-in duration-500">
                <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-indigo-700 h-full transition-all duration-500 ease-linear shadow-[0_0_10px_rgba(79,70,229,0.4)]" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-3">
                  <span className="text-[10px] font-bold text-indigo-600 uppercase animate-pulse">{status}</span>
                  <span className="text-[10px] font-black text-gray-400">%{Math.floor(progress)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}