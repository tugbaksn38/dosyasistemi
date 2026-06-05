// dosyasistemi\app\pdf-to-word\page.tsx

"use client";
import { useState, useRef } from "react";

export default function PdfToWordPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");

  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null);

  const handleConvert = () => {
    if (!files.length) return;

    setLoading(true);
    setProgress(0);
    setStatus("PDF yükleniyor...");

    const formData = new FormData();
    formData.append("tip", "pdf-to-word");
    files.forEach((f) => formData.append("files", f));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/donusum");
    xhr.responseType = "blob";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const uploadPercent = Math.round((event.loaded / event.total) * 80);
        setProgress(uploadPercent);
        if (uploadPercent >= 80) {
          setStatus("Word belgesi oluşturuluyor (Lütfen bekleyin)...");
          startFakeProgress();
        }
      }
    };

    const startFakeProgress = () => {
      if (fakeProgressRef.current) return;
      fakeProgressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 95) return prev + 1;
          if (prev < 99) return prev + 0.5;
          return prev;
        });
      }, 500);
    };

    xhr.onload = () => {
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current);
      fakeProgressRef.current = null;

      if (xhr.status === 200) {
        setProgress(100);
        setStatus("Dönüşüm bitti! İndiriliyor...");

        const blob = new Blob([xhr.response], {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = files[0].name.replace(/\.[^/.]+$/, "") + " - Dönüştürüldü.docx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        setTimeout(() => {
          setLoading(false);
          setProgress(0);
          setStatus("");
        }, 1200);
      } else {
        alert("Dönüştürme hatası: " + xhr.statusText);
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
            <h1 className="text-center fw-bold fs-2 mb-2">📄 PDF → Word Dönüştürücü</h1>
            <p className="text-center text-muted mb-4 pb-2">
              PDF belgelerinizi düzenlenebilir Word (.docx) formatına çevirin
            </p>

            {/* Sürükle Bırak / Yükleme Alanı */}
            <label 
              className="d-flex flex-column align-items-center justify-content-center border border-2 border-dashed rounded-4 p-5 cursor-pointer bg-light border-secondary border-opacity-25"
              style={{ cursor: "pointer" }}
            >
              <div className="bg-success bg-opacity-10 text-success rounded-circle p-3 mb-3">
                <svg className="bi" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v11.5a.5.5 0 0 1-1 0V2.5A.5.5 0 0 1 8 2Zm-4 4a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7A.5.5 0 0 1 4 6Z"/>
                </svg>
              </div>
              <span className="fs-5 fw-semibold text-dark">PDF dosyasını yükle</span>
              <span className="text-muted small mt-1">Sürükle bırak veya seç</span>
              <input 
                type="file" 
                accept=".pdf" 
                className="d-none" 
                onChange={(e) => setFiles(Array.from(e.target.files || []))} 
              />
            </label>

            {/* Dosya Bilgisi Gösterimi */}
            {files.length > 0 && (
              <div className="alert alert-success mt-4 d-flex justify-content-center align-items-center gap-2 m-0 py-2 rounded-3">
                <span className="text-truncate fw-medium" style={{ maxWidth: "250px" }}>{files[0].name}</span>
                <span className="small">({(files[0].size / 1024).toFixed(1)} KB)</span>
              </div>
            )}

            {/* Dönüştürme Butonu */}
            <button
              onClick={handleConvert}
              disabled={!files.length || loading}
              className={`btn btn-lg w-full mt-4 py-3 rounded-3 fw-bold text-white shadow-sm ${
                !files.length || loading ? "btn-secondary disabled" : "btn-success"
              }`}
            >
              {loading ? "İşlem yapılıyor..." : "Word Olarak İndir"}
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
                  <span className="text-success text-opacity-75">{status}</span>
                  <span className="badge bg-light text-dark border">%{Math.floor(progress)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}