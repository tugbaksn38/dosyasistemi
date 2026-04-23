// C:\Users\sifre\Desktop\dosyasistemi\src\app\jpg-to-pdf\page.tsx

"use client"

import { useState } from "react"

export default function JpgToPdfPage() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  // ==============================
  // JPG → PDF DÖNÜŞÜM
  // ==============================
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
    <div className="flex flex-col items-center justify-center min-h-[80vh] mt-8 px-4">
      <div className="w-full max-w-2xl bg-white/80 shadow-2xl rounded-3xl p-10 border">

        <h1 className="text-4xl font-bold text-center mb-8">
          JPG → PDF Dönüştürme
        </h1>

        <p className="text-center text-gray-600 mb-6">
          JPG resimlerinizi tek bir PDF dosyasında birleştirin
        </p>

        {/* DOSYA SEÇME */}
        <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 cursor-pointer hover:border-indigo-500 transition">
          <span className="text-lg font-medium text-gray-700 mb-2">
            JPG dosyalarını yükle
          </span>
          <span className="text-sm text-gray-500">
            (.jpg veya .jpeg)
          </span>
          <input
            type="file"
            multiple
            accept=".jpg,.jpeg,image/jpeg"
            className="hidden"
            onChange={(e) =>
              setFiles(Array.from(e.target.files || []))
            }
          />
        </label>

        {files.length > 0 && (
          <div className="mt-4 text-sm text-gray-600 text-center">
            {files.length} dosya seçildi
            <ul className="mt-2 text-xs text-gray-500 max-h-20 overflow-y-auto">
              {Array.from(files).map((file, index) => (
                <li key={index}>
                  {index + 1}. {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* DÖNÜŞTÜR BUTONU */}
        <button
          onClick={handleConvert}
          disabled={loading}
          className="w-full mt-6 py-4 rounded-2xl text-white font-semibold bg-linear-to-r from-purple-500 to-purple-600 shadow-lg disabled:opacity-50 hover:shadow-xl transition"
        >
          {loading ? "Dönüştürülüyor..." : "PDF Oluştur"}
        </button>

        {/* PROGRESS BAR */}
        {loading && (
          <div className="mt-6">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-indigo-600 h-4 rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="text-center text-sm mt-2">
              %{progress}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}