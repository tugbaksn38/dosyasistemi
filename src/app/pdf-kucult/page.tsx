// dosyasistemi\app\pdf-kucult\page.tsx

'use client';

import { useState, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

export default function PdfKucultPage() {
  const [file, setFile] = useState<File | null>(null);
  const [kucultulmusPdf, setKucultulmusPdf] = useState<Blob | null>(null);
  const [orijinalBoyut, setOrijinalBoyut] = useState<string>('');
  const [yeniBoyut, setYeniBoyut] = useState<string>('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kucultmeSeviyesi, setKucultmeSeviyesi] = useState<'dusuk' | 'orta' | 'yuksek'>('orta');
  const [hata, setHata] = useState('');
  const [tasarruf, setTasarruf] = useState<string>('');
  const [progress, setProgress] = useState(0);
  
  const fakeProgressRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setKucultulmusPdf(null);
    setTasarruf('');
    setProgress(0);
  }, [kucultmeSeviyesi]);

  const onDrop = (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setKucultulmusPdf(null);
      setTasarruf('');
      const boyutMB = (selectedFile.size / (1024 * 1024)).toFixed(2);
      setOrijinalBoyut(`${boyutMB} MB`);
      setHata('');
      setProgress(0);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  const handleKucult = () => {
    if (!file) return;

    setYukleniyor(true);
    setProgress(0);
    setHata('');

    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('kalite', kucultmeSeviyesi);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/pdf-kucult");
    xhr.responseType = "blob";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const uploadPercent = Math.round((event.loaded / event.total) * 70);
        setProgress(uploadPercent);
        if (uploadPercent >= 70) startFakeProgress();
      }
    };

    const startFakeProgress = () => {
      if (fakeProgressRef.current) return;
      fakeProgressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 90) return prev + 1;
          if (prev < 98) return prev + 0.2;
          return prev;
        });
      }, 500);
    };

    xhr.onload = () => {
      if (fakeProgressRef.current) clearInterval(fakeProgressRef.current);
      fakeProgressRef.current = null;

      if (xhr.status === 200) {
        setProgress(100);
        const blob = xhr.response;
        
        const eskiBoyutHeader = xhr.getResponseHeader('X-Eski-Boyut');
        const yeniBoyutHeader = xhr.getResponseHeader('X-Yeni-Boyut');
        const tasarrufHeader = xhr.getResponseHeader('X-Tasarruf');

        if (eskiBoyutHeader) setOrijinalBoyut(eskiBoyutHeader);
        if (yeniBoyutHeader) setYeniBoyut(yeniBoyutHeader);
        if (tasarrufHeader) setTasarruf(decodeURIComponent(tasarrufHeader));
        
        setKucultulmusPdf(blob);
        setTimeout(() => setYukleniyor(false), 800);
      } else {
        setHata("Sıkıştırma işlemi başarısız oldu.");
        setYukleniyor(false);
      }
    };

    xhr.onerror = () => {
      setHata("Sunucuyla bağlantı kurulamadı.");
      setYukleniyor(false);
    };

    xhr.send(formData);
  };

  const indir = () => {
    if (!kucultulmusPdf || !file) return;
    const url = window.URL.createObjectURL(kucultulmusPdf);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kucultulmus-${file.name}`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="container py-5 font-sans">
      <div className="card shadow-lg border-0 rounded-4 overflow-hidden bg-white">
        <div className="row g-0">
          
          {/* SOL PANEL: DOSYA YÜKLEME */}
          <div className="col-12 col-md-6 p-4 p-sm-5 bg-light border-end d-flex flex-column justify-content-center text-center">
            <h2 className="fw-bold fs-4 mb-1 text-dark">1. Dosyanı Seç</h2>
            <p className="text-muted small mb-4 italic">PDF&apos;i buraya sürükle veya seç</p>

            <div 
              {...getRootProps()} 
              className={`d-flex flex-column align-items-center justify-content-center border border-2 border-dashed rounded-4 p-5 cursor-pointer transition ${
                isDragActive ? "border-danger bg-white" : "border-secondary border-opacity-25 bg-white hover-border-danger"
              }`}
              style={{ minHeight: "280px", cursor: "pointer" }}
            >
              <input {...getInputProps()} className="d-none" />
              <div className="text-center">
                <span className="fs-1 d-block mb-3">📄</span>
                <span className="text-dark fw-bold d-block px-3 text-truncate" style={{ maxWidth: "280px" }}>
                  {file ? file.name : "Dosya Seç veya Sürükle"}
                </span>
                {file && (
                  <span className="badge bg-danger mt-2 text-uppercase tracking-wider">
                    {orijinalBoyut}
                  </span>
                )}
              </div>
            </div>
            
            {file && !yukleniyor && (
              <button 
                onClick={() => { setFile(null); setKucultulmusPdf(null); }} 
                className="btn btn-link btn-sm text-danger text-decoration-none fw-bold text-uppercase mt-3"
              >
                Dosyayı Değiştir
              </button>
            )}
          </div>

          {/* SAĞ PANEL: AYARLAR VE İŞLEMLER */}
          <div className="col-12 col-md-6 p-4 p-sm-5 d-flex flex-column justify-content-between bg-white">
            <div>
              <h2 className="fw-bold fs-4 mb-1 text-dark">2. Sıkıştırma Ayarları</h2>
              <p className="text-muted small mb-4">Sıkıştırma kalitesini belirleyin</p>
              
              {/* Kalite Seçenekleri Buton Grubu */}
              <div className="row g-2 mb-4">
                {(['dusuk', 'orta', 'yuksek'] as const).map((s) => (
                  <div key={s} className="col-4">
                    <button 
                      onClick={() => setKucultmeSeviyesi(s)} 
                      disabled={yukleniyor}
                      className={`btn w-100 py-3 rounded-3 fw-bold small border-2 d-flex flex-column align-items-center gap-1 ${
                        kucultmeSeviyesi === s 
                          ? "btn-outline-danger active bg-danger bg-opacity-10" 
                          : "btn-light text-muted border-transparent"
                      }`}
                    >
                      <span className="fs-4">{s === 'dusuk' ? '📉' : s === 'orta' ? '⚖️' : '💎'}</span>
                      <span style={{ fontSize: "11px" }}>{s.toUpperCase()}</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Bilgi / Sonuç Ekranı */}
              <div className="card border-0 bg-light rounded-4 p-4 text-center">
                {kucultulmusPdf ? (
                  <div className="animate-fade-in">
                    <div className="d-flex justify-content-between small fw-bold text-muted text-uppercase mb-2">
                      <span>Orijinal: {orijinalBoyut}</span>
                      <span>Yeni: {yeniBoyut}</span>
                    </div>
                    <div className="alert alert-success py-2 rounded-3 fw-bold mb-0 shadow-sm">
                      🎉 {tasarruf} DAHA KÜÇÜK
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-uppercase tracking-wider small fw-bold text-secondary mb-1">
                      {yukleniyor ? "İŞLEM SÜRÜYOR" : "HAZIR"}
                    </p>
                    <p className="text-muted small mb-0 italic">
                      {kucultmeSeviyesi === 'dusuk' ? "Maksimum sıkıştırma (Görsel kalitesi düşebilir)." : 
                       kucultmeSeviyesi === 'orta' ? "Kalite ve boyut arasında ideal denge." : 
                       "En iyi görüntü kalitesi, az sıkıştırma."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Aksiyon Butonları ve Progress Bar */}
            <div className="mt-4">
              {hata && <div className="alert alert-danger py-2 small rounded-3 mb-3">❌ {hata}</div>}
              
              {!kucultulmusPdf ? (
                <button 
                  onClick={handleKucult} 
                  disabled={!file || yukleniyor} 
                  className={`btn btn-lg w-100 py-3 rounded-3 fw-bold text-white shadow-sm ${
                    !file || yukleniyor ? "btn-secondary disabled" : "btn-danger"
                  }`}
                >
                  {yukleniyor ? "SIKIŞTIRILIYOR..." : "PDF'İ SIKIŞTIR"}
                </button>
              ) : (
                <button 
                  onClick={indir} 
                  className="btn btn-success btn-lg w-100 py-3 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                >
                  <span>📥</span> İNDİR
                </button>
              )}

              {yukleniyor && (
                <div className="mt-3">
                  <div className="progress rounded-pill" style={{ height: "10px" }}>
                    <div 
                      className="progress-bar progress-bar-striped progress-bar-animated bg-danger" 
                      role="progressbar"
                      style={{ width: `${progress}%`, transition: "width 0.3s ease" }}
                    ></div>
                  </div>
                  <p className="text-center text-muted small fw-bold mt-2 mb-0 tracking-wider">
                     %{Math.floor(progress)} TAMAMLANDI
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}