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
  
  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null)

  const handleAyir = () => {
    if (!file) return
    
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

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const uploadPercent = Math.round((e.loaded / e.total) * 70)
        setProgress(uploadPercent)
        
        if (uploadPercent >= 70) {
          setStatus("Sunucu PDF'i parçalara ayırıyor...")
          startFakeProgress()
        }
      }
    }

    const startFakeProgress = () => {
      if (fakeProgressRef.current) return
      
      fakeProgressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 85) return prev + 1
          if (prev < 95) return prev + 0.3
          if (prev < 98) return prev + 0.1
          return prev
        })
      }, 400)
    }
    
    xhr.onload = () => {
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
    <div className="container py-5 font-sans">
      <div className="card shadow-lg border-0 rounded-4 overflow-hidden bg-white">
        <div className="row g-0">
          
          {/* SOL PANEL: DOSYA YÜKLEME */}
          <div className="col-12 col-md-6 p-4 p-sm-5 bg-light border-end d-flex flex-column justify-content-center">
            <h2 className="fw-bold fs-4 mb-1 text-center text-dark">1. Dosyanı Seç</h2>
            <p className="text-muted small mb-4 text-center italic">Ayırmak istediğin orijinal PDF dosyasını yükle</p>
            
            <label 
              className="d-flex flex-column align-items-center justify-content-center border border-2 border-dashed border-indigo rounded-4 p-5 cursor-pointer bg-white"
              style={{ minHeight: "280px", cursor: "pointer" }}
            >
              <div className="text-center">
                <span className="fs-1 d-block mb-3">📄</span>
                <span className="text-dark fw-bold d-block px-3 text-truncate" style={{ maxWidth: "280px" }}>
                  {file ? file.name : "PDF Dosyasını Buraya Bırak"}
                </span>
                <span className="text-muted small mt-1 d-block">veya tıklayarak seç</span>
              </div>
              <input type="file" accept=".pdf" className="d-none" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
            
            {file && !loading && (
              <div className="alert alert-indigo border mt-3 d-flex justify-content-between align-items-center m-0 py-2 rounded-3 bg-white">
                <span className="text-truncate small fw-medium text-primary" style={{ maxWidth: "200px" }}>{file.name}</span>
                <span className="badge bg-primary">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
              </div>
            )}
          </div>

          {/* SAĞ PANEL: AYARLAR */}
          <div className="col-12 col-md-6 p-4 p-sm-5 d-flex flex-column justify-content-between bg-white">
            <div>
              <h2 className="fw-bold fs-4 mb-1 text-dark">2. Ayırma Şekli</h2>
              <p className="text-muted small mb-4">Parçaların nasıl bölüneceğine karar ver</p>
              
              {/* Sekme Seçenekleri */}
              <div className="nav nav-pills bg-light p-1 rounded-3 mb-4 d-flex">
                <button 
                  onClick={() => {setMod("boyut"); setDeger(10)}}
                  className={`nav-link flex-grow-1 py-2 fw-bold small rounded-2 transition border-0 ${mod === "boyut" ? "bg-white text-primary shadow-sm" : "text-muted"}`}
                >
                  📏 BOYUT (MB)
                </button>
                <button 
                  onClick={() => {setMod("sayfa"); setDeger(1)}}
                  className={`nav-link flex-grow-1 py-2 fw-bold small rounded-2 transition border-0 ${mod === "sayfa" ? "bg-white text-primary shadow-sm" : "text-muted"}`}
                >
                  📄 SAYFA SAYISI
                </button>
              </div>

              {/* Slider Alanı */}
              <div className="card border-0 bg-light rounded-4 p-4 shadow-inner mb-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <label className="small fw-bold text-uppercase text-muted">
                    {mod === "boyut" ? "Hedef Dosya Boyutu" : "Bölünecek Sayfa Sayısı"}
                  </label>
                  <span className="fs-3 fw-black text-primary">
                    {deger} <span className="fs-6 text-opacity-50">{mod === "boyut" ? "MB" : "SAYFA"}</span>
                  </span>
                </div>
                <input 
                  type="range" min="1" max={mod === "boyut" ? "100" : "500"} value={deger}
                  onChange={(e) => setDeger(parseInt(e.target.value))}
                  className="form-range"
                />
                <div className="alert alert-light border text-muted small mt-3 p-2 mb-0 rounded-3">
                  {mod === "boyut" 
                    ? "💡 Her bir parça yaklaşık seçtiğiniz MB değerini geçmeyecek şekilde hesaplanır." 
                    : `💡 PDF'iniz her ${deger} sayfada bir bölünerek ZIP paketi haline getirilir.`}
                </div>
              </div>
            </div>

            {/* Tetikleme Butonu ve Progress */}
            <div className="mt-4">
              <button
                onClick={handleAyir}
                disabled={loading || !file}
                className={`btn btn-lg w-100 py-3 rounded-3 fw-bold text-white shadow-sm ${
                  loading || !file ? "btn-secondary disabled" : "btn-primary"
                }`}
              >
                {loading ? "İŞLEM YAPILIYOR..." : "HEMEN AYIR VE İNDİR"}
              </button>

              {loading && (
                <div className="mt-3">
                  <div className="progress rounded-pill" style={{ height: "12px" }}>
                    <div 
                      className="progress-bar progress-bar-striped progress-bar-animated bg-primary" 
                      role="progressbar"
                      style={{ width: `${progress}%`, transition: "width 0.4s linear" }}
                    ></div>
                  </div>
                  <div className="d-flex justify-content-between mt-2 small fw-bold">
                    <span className="text-primary text-opacity-75 animate-pulse">{status}</span>
                    <span className="text-muted">%{Math.floor(progress)}</span>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}