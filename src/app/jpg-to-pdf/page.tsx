// C:\Users\sifre\Desktop\dosyasistemi\src\app\jpg-to-pdf\page.tsx


"use client"

import { useState } from "react"

export default function JpgToPdfPage() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleConvert = () => {
    if (!files.length) return

    setLoading(true)
    setProgress(0)

    const formData = new FormData()
    formData.append("tip", "jpg-to-pdf")
    files.forEach((f) => formData.append("files", f))

    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/donusum")
    xhr.responseType = "blob"

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100)
        setProgress(percent)
      }
    }

    xhr.onload = () => {
      if (xhr.status === 200) {
        const blob = new Blob([xhr.response], {
          type: "application/pdf",
        })

        const url = window.URL.createObjectURL(blob)

        const a = document.createElement("a")
        a.href = url
        a.download = "Mega PDF - Donusturuldu.pdf"
        document.body.appendChild(a)
        a.click()
        a.remove()

        window.URL.revokeObjectURL(url)
      } else {
        alert("Dönüştürme hatası")
      }

      setLoading(false)
      setProgress(0)
    }

    xhr.onerror = () => {
      alert("Sunucu hatası")
      setLoading(false)
      setProgress(0)
    }

    xhr.send(formData)
  }

  return (
    <div className="container py-5 font-sans">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-sm-5 bg-white">
            
            <h1 className="text-center fw-bold fs-2 mb-2">🖼️ JPG → PDF Dönüştürücü</h1>
            <p className="text-center text-muted mb-4 pb-2">
              JPG resimlerinizi tek bir PDF dosyasında birleştirin
            </p>

            {/* DOSYA SEÇME ALANI */}
            <label 
              className="d-flex flex-column align-items-center justify-content-center border border-2 border-dashed rounded-4 p-5 cursor-pointer bg-light border-secondary border-opacity-25"
              style={{ cursor: "pointer", minHeight: "180px" }}
            >
              <div className="bg-info bg-opacity-10 text-info rounded-circle p-3 mb-3">
                <span className="fs-2">🖼️</span>
              </div>
              <span className="fs-5 fw-semibold text-dark">JPG dosyalarını yükle</span>
              <span className="text-muted small mt-1">(.jpg veya .jpeg formatında)</span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,image/jpeg"
                className="d-none"
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
              />
            </label>

            {/* SEÇİLEN DOSYALARIN LİSTESİ */}
            {files.length > 0 && (
              <div className="alert alert-info mt-4 rounded-3 p-3">
                <div className="fw-bold mb-2 text-dark small text-uppercase">
                  📂 {files.length} Dosya Seçildi:
                </div>
                <ul className="list-unstyled m-0 overflow-auto text-muted small" style={{ maxHeight: "120px" }}>
                  {Array.from(files).map((file, index) => (
                    <li key={index} className="py-1 border-bottom border-light text-truncate">
                      <strong>{index + 1}.</strong> {file.name} <span className="text-muted opacity-75">({(file.size / 1024).toFixed(1)} KB)</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* DÖNÜŞTÜR BUTONU */}
            <button
              onClick={handleConvert}
              disabled={loading || files.length === 0}
              className={`btn btn-lg w-100 mt-4 py-3 rounded-3 fw-bold text-white shadow-sm ${
                loading || files.length === 0 ? "btn-secondary disabled" : "btn-info"
              }`}
            >
              {loading ? "Dönüştürülüyor..." : "PDF Oluştur ve İndir"}
            </button>

            {/* PROGRESS BAR */}
            {loading && (
              <div className="mt-4 pt-2">
                <div className="progress rounded-pill" style={{ height: "14px" }}>
                  <div
                    className="progress-bar progress-bar-striped progress-bar-animated bg-info"
                    role="progressbar"
                    style={{ width: `${progress}%`, transition: "width 0.2s ease" }}
                  ></div>
                </div>
                <div className="text-center small fw-bold text-info mt-2">
                  %{progress} İŞLENİYOR
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}