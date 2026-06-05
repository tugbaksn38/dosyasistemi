// C:\Users\sifre\Desktop\dosyasistemi\src\app\excel-to-pdf\page.tsx
"use client";

import { useState, useRef } from "react";

export default function ExcelToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  
  // Progress kontrolü için bir interval referansı
  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null);

  const handleConvert = () => {
    if (!files.length) return;

    setLoading(true);
    setProgress(0);
    setStatus("Dosyalar yükleniyor...");

    const formData = new FormData();
    formData.append("tip", "excel-to-pdf");
    files.forEach((f) => formData.append("files", f));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/donusum");
    xhr.responseType = "blob";

    // 1. GERÇEK YÜKLEME (0 - 70 arası)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const uploadPercent = Math.round((event.loaded / event.total) * 70);
        setProgress(uploadPercent);
        
        if (uploadPercent >= 70) {
          setStatus("Excel tabloları PDF'e dönüştürülüyor (Lütfen bekleyin)...");
          startFakeProgress();
        }
      }
    };

    // 2. YAPAY İLERLEME (70 - 98 arası yavaşlatma)
    const startFakeProgress = () => {
      if (fakeProgressRef.current) return;
      
      fakeProgressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 90) return prev + 1;
          if (prev < 98) return prev + 0.3;
          return prev;
        });
      }, 500);
    };

    xhr.onload = () => {
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current);
      fakeProgressRef.current = null;
      
      if (xhr.status === 200) {
        setProgress(100);
        setStatus("Tamamlandı! İndiriliyor...");
        
        const blob = new Blob([xhr.response], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "Mega-PDF-Excel-Donusturuldu.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        setTimeout(() => {
          setLoading(false);
          setProgress(0);
          setStatus("");
          setFiles([]);
        }, 1500);
      } else {
        alert("Dönüştürme işlemi sırasında bir hata oluştu.");
        setLoading(false);
      }
    };

    xhr.onerror = () => {
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current);
      alert("Sunucu hatası");
      setLoading(false);
    };

    xhr.send(formData);
  };

  return (
    <div className="container py-5 font-sans">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="card shadow-lg border-0 rounded-4 p-4 p-sm-5 bg-white">
            <h1 className="text-center fw-bold fs-2 mb-2">📊 Excel → PDF Dönüştürücü</h1>
            <p className="text-center text-muted mb-4 pb-2">
              Excel tablolarınızı saniyeler içinde profesyonel PDF dökümanlarına dönüştürün
            </p>

            {/* Sürükle Bırak / Yükleme Alanı */}
            <label 
              className="d-flex flex-column align-items-center justify-content-center border border-2 border-dashed rounded-4 p-5 cursor-pointer bg-light border-success border-opacity-25"
              style={{ cursor: "pointer" }}
            >
              <div className="bg-success bg-opacity-10 text-success rounded-circle p-3 mb-3">
                <span className="fs-2">📁</span>
              </div>
              <span className="fs-5 fw-semibold text-dark text-center">
                {files.length > 0 ? `${files.length} dosya seçildi` : "Excel dosyalarını yükle"}
              </span>
              <span className="text-muted small mt-1">.xls veya .xlsx formatında</span>
              <input
                type="file"
                multiple
                accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="d-none"
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
              />
            </label>

            {/* Seçilen Dosyaların Listesi */}
            {files.length > 0 && !loading && (
              <div className="alert alert-success mt-4 rounded-3 p-3">
                <p className="text-uppercase tracking-wider small fw-bold text-success mb-2">📂 Seçilen Dosyalar:</p>
                <div className="overflow-auto" style={{ maxHeight: "150px" }}>
                  {files.map((file, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center text-muted small py-1 border-bottom border-light last:border-0">
                      <span className="text-truncate pr-3"><strong>{index + 1}.</strong> {file.name}</span>
                      <span className="badge bg-light text-dark border">{(file.size / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dönüştürme Butonu */}
            <button
              onClick={handleConvert}
              disabled={loading || files.length === 0}
              className={`btn btn-lg w-full mt-4 py-3 rounded-3 fw-bold text-white shadow-sm ${
                loading || files.length === 0 ? "btn-secondary disabled" : "btn-success"
              }`}
            >
              {loading ? "İşlem yapılıyor..." : "PDF Olarak İndir"}
            </button>

            {/* Yükleme / İlerleme Çubuğu (Progress Bar) */}
            {loading && (
              <div className="mt-4 pt-2">
                <div className="progress rounded-pill" style={{ height: "14px" }}>
                  <div
                    className="progress-bar progress-bar-striped progress-bar-animated bg-success"
                    role="progressbar"
                    style={{ width: `${progress}%`, transition: "width 0.5s ease" }}
                  ></div>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-2 small fw-bold text-uppercase">
                  <span className="text-success text-opacity-75 animate-pulse">{status}</span>
                  <span className="badge bg-light text-dark border">%{Math.floor(progress)}</span>
                </div>
              </div>
            )}

            {/* Bilgi Notu Bölümü */}
            <div className="mt-4 text-center border-top pt-4 text-muted small">
              <div className="row">
                <div className="col-6 border-end">
                  <p className="mb-0 text-success fw-semibold">✅ Tablo Yapısı Korunur</p>
                </div>
                <div className="col-6">
                  <p className="mb-0 text-success fw-semibold">✅ Formüller Sabit Kalır</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}