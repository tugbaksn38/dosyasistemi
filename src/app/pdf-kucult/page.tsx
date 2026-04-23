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

  // KRİTİK EKLEME: Kalite değiştiğinde mevcut sıkıştırılmış dosyayı sıfırla
  // Bu sayede "İndir" butonu gider, "Sıkıştır" butonu geri gelir.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
    <div className="flex items-center justify-center min-h-[85vh] p-4 bg-gray-50/50">
      <div className="w-full max-w-5xl bg-white shadow-2xl rounded-[2.5rem] overflow-hidden border border-gray-100 flex flex-col md:flex-row min-h-150">
        
        {/* SOL: YÜKLEME */}
        <div className="w-full md:w-1/2 p-10 bg-red-50/30 border-r border-gray-100 flex flex-col justify-center text-center">
          <h2 className="text-2xl font-bold mb-2 text-gray-800">1. Dosyanı Seç</h2>
          <p className="text-sm text-gray-500 mb-8 italic">PDF&apos;i buraya sürükle veya seç</p>

          <div {...getRootProps()} className={`flex flex-col items-center justify-center h-80 border-3 border-dashed rounded-4xl cursor-pointer transition-all relative group ${isDragActive ? "border-red-400 bg-white" : "border-red-200 bg-gray-50/50 hover:border-red-400 hover:bg-white"}`}>
            <input {...getInputProps()} />
            <div className="flex flex-col items-center">
              <span className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">📄</span>
              <span className="text-gray-600 font-bold px-6">{file ? file.name : "Dosya Seç"}</span>
              {file && <span className="text-xs text-red-500 mt-2 font-black tracking-widest uppercase">{orijinalBoyut}</span>}
            </div>
          </div>
          {file && !yukleniyor && (
            <button onClick={() => { setFile(null); setKucultulmusPdf(null); }} className="mt-4 text-red-500 text-[10px] font-black uppercase hover:underline">Dosyayı Değiştir</button>
          )}
        </div>

        {/* SAĞ: AYARLAR VE PROGRESS */}
        <div className="w-full md:w-1/2 p-10 flex flex-col justify-between bg-white">
          <div>
            <h2 className="text-2xl font-bold mb-2 text-gray-800">2. Ayarlar</h2>
            <div className="grid grid-cols-3 gap-3 my-8">
              {(['dusuk', 'orta', 'yuksek'] as const).map((s) => (
                <button 
                  key={s} 
                  onClick={() => setKucultmeSeviyesi(s)} 
                  disabled={yukleniyor}
                  className={`py-4 rounded-2xl text-[10px] font-black transition-all border-2 flex flex-col items-center gap-1 ${kucultmeSeviyesi === s ? "border-red-500 bg-red-50 text-red-600 shadow-lg shadow-red-50" : "border-gray-50 bg-gray-50 text-gray-400 hover:border-red-100"}`}
                >
                  <span className="text-xl">{s === 'dusuk' ? '📉' : s === 'orta' ? '⚖️' : '💎'}</span>
                  {s.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 min-h-35 flex flex-col justify-center transition-all">
              {kucultulmusPdf ? (
                <div className="space-y-3 animate-in fade-in zoom-in duration-300">
                  <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                    <span>Orijinal: {orijinalBoyut}</span>
                    <span>Sıkıştırılmış: {yeniBoyut}</span>
                  </div>
                  <div className="bg-green-500 text-white py-2 rounded-xl text-center font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100">
                    🎉 {tasarruf} DAHA KÜÇÜK
                  </div>
                  <p className="text-[9px] text-center text-gray-400 italic">Başka bir kalite seçerek yeniden sıkıştırabilirsiniz.</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{yukleniyor ? "İŞLEM SÜRÜYOR" : "HAZIR"}</p>
                  <p className="text-[10px] text-gray-400 italic px-4">
                    {kucultmeSeviyesi === 'dusuk' ? "Maksimum sıkıştırma (Görsel kalitesi düşebilir)." : 
                     kucultmeSeviyesi === 'orta' ? "Kalite ve boyut arasında ideal denge." : 
                     "En iyi görüntü kalitesi, az sıkıştırma."}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8">
            {hata && <div className="mb-4 p-3 bg-red-50 text-red-600 text-[10px] rounded-xl font-bold border border-red-100">❌ {hata}</div>}
            
            {!kucultulmusPdf ? (
              <button 
                onClick={handleKucult} 
                disabled={!file || yukleniyor} 
                className="w-full py-6 rounded-3xl text-white font-black text-xl bg-red-600 hover:bg-red-700 transition-all shadow-xl shadow-red-100 disabled:bg-gray-200 transform active:scale-95"
              >
                {yukleniyor ? "SIKIŞTIRILIYOR..." : "PDF'İ SIKIŞTIR"}
              </button>
            ) : (
              <div className="flex flex-col gap-3">
                <button onClick={indir} className="w-full py-6 rounded-3xl text-white font-black text-xl bg-green-500 hover:bg-green-600 transition-all shadow-xl shadow-green-100 transform active:scale-95 flex items-center justify-center gap-2">
                  <span>📥</span> İNDİR
                </button>
              </div>
            )}

            {yukleniyor && (
              <div className="mt-6">
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="bg-red-600 h-full transition-all duration-300 ease-out" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-center text-[9px] font-black text-gray-300 mt-2 tracking-widest uppercase">
                   %{Math.floor(progress)} TAMAMLANDI
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}