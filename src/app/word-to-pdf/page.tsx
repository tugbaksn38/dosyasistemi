// dosyasistemi\app\word-to-pdf\page.tsx

"use client";
import { useState, useRef } from "react";

export default function WordToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");

  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null);

  const handleConvert = () => {
    if (!files.length) return;

    setLoading(true);
    setProgress(0);
    setStatus("Word dosyası yükleniyor...");

    const formData = new FormData();
    formData.append("tip", "word-to-pdf");
    files.forEach((f) => formData.append("files", f));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/donusum");
    xhr.responseType = "blob";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const uploadPercent = Math.round((event.loaded / event.total) * 80);
        setProgress(uploadPercent);
        if (uploadPercent >= 80) {
          setStatus("PDF belgesi oluşturuluyor (Lütfen bekleyin)...");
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

        const blob = new Blob([xhr.response], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = files[0].name.replace(/\.[^/.]+$/, "") + " - Dönüştürüldü.pdf";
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
    <div className="flex flex-col items-center justify-center min-h-[80vh] mt-8 px-4 font-sans">
      <div className="w-full max-w-2xl bg-white shadow-2xl rounded-3xl p-10 border border-gray-100">
        <h1 className="text-3xl font-bold text-center mb-6">📄 Word → PDF Dönüştürücü</h1>
        <p className="text-center text-gray-500 mb-8">
          Word belgelerinizi PDF formatına çevirin
        </p>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl p-12 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-all group">
          <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span className="text-lg font-medium text-gray-700">Word dosyasını yükle</span>
          <span className="text-sm text-gray-400 mt-1">.doc veya .docx formatında</span>
          <input 
            type="file" 
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
            className="hidden" 
            onChange={(e) => setFiles(Array.from(e.target.files || []))} 
          />
        </label>

        {files.length > 0 && (
          <div className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-blue-700 bg-blue-50 py-2 rounded-lg">
            <span className="truncate max-w-62.5">{files[0].name}</span>
            <span>({(files[0].size / 1024).toFixed(1)} KB)</span>
          </div>
        )}

        <button
          onClick={handleConvert}
          disabled={!files.length || loading}
          className={`w-full mt-8 py-4 rounded-xl text-white font-bold transition-all shadow-lg active:scale-[0.98] ${
            !files.length || loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "İşlem yapılıyor..." : "PDF Olarak İndir"}
        </button>

        {loading && (
          <div className="mt-8 space-y-3">
            <div className="w-full bg-gray-100 rounded-full h-3.5 overflow-hidden border border-gray-50">
              <div
                className="bg-blue-500 h-full transition-all duration-500 ease-linear shadow-[0_0_10px_rgba(59,130,246,0.4)]"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
              <span className="text-blue-600 animate-pulse">{status}</span>
              <span className="text-gray-500 bg-gray-100 px-2 py-1 rounded">%{Math.floor(progress)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

