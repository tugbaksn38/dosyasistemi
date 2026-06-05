"use client";

import Link from "next/link";
import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect } from "react";

export default function HomePage() {
  useEffect(() => {
    // Bootstrap JS'i client-side'da güvenle import et
    require("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);

  const tools = [
    {
      title: "Word → PDF",
      description: "Word belgelerinizi PDF formatına dönüştürün",
      icon: "📄",
      href: "/word-to-pdf",
      color: "primary",
      badge: "En Popüler",
    },
    {
      title: "PDF → Word",
      description: "PDF belgelerinizi düzenlenebilir Word formatına çevirin",
      icon: "📝",
      href: "/pdf-to-word",
      color: "success",
      badge: "Yüksek Kalite",
    },
    {
      title: "JPG → PDF",
      description: "JPG resimlerinizi tek bir PDF dosyasında birleştirin",
      icon: "🖼️",
      href: "/jpg-to-pdf",
      color: "info",
      badge: "Toplu İşlem",
    },
    {
      title: "PDF Ayır",
      description: "PDF dosyanızı boyutuna göre parçalara ayırın",
      icon: "✂️",
      href: "/pdf-ayir",
      color: "warning",
      badge: "Gelişmiş",
    },
    {
      title: "PDF Küçült",
      description: "PDF dosyanızın boyutunu sıkıştırarak küçültün",
      icon: "🗜️",
      href: "/pdf-kucult",
      color: "danger",
      badge: "Akıllı Sıkıştırma",
    },
    {
      title: "Excel → PDF",
      description: "Excel tablolarınızı PDF formatına dönüştürün",
      icon: "📊",
      href: "/excel-to-pdf",
      color: "secondary",
      badge: "Yeni",
    },
  ];

  const stats = [
    { number: "50K+", label: "Mutlu Kullanıcı", icon: "👥" },
    { number: "1M+", label: "Dönüştürülen Dosya", icon: "📁" },
    { number: "%99.9", label: "Başarı Oranı", icon: "🎯" },
    { number: "7/24", label: "Destek", icon: "💬" },
  ];

  return (
    <div className="bg-light">
      {/* Hero Section - Gradyan arka plan Tailwind tarzı özel class veya inline style ile değiştirildi */}
      <section 
        className="text-white py-5" 
        style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
      >
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <h1 className="display-4 fw-bold mb-4">
                Dosyalarınızı <span className="text-warning">Hızlıca</span> Dönüştürün
              </h1>
              <p className="lead mb-4 opacity-90">
                Word, PDF, JPG, Excel - Tüm formatlar arasında güvenli ve ücretsiz dönüşüm.
                Saniyeler içinde sonuç alın!
              </p>
              <div className="d-flex gap-3">
                <Link href="#tools" className="btn btn-light btn-lg px-4 text-decoration-none">
                  <i className="bi bi-play-fill me-2"></i>
                  Hemen Başla
                </Link>
                <button className="btn btn-outline-light btn-lg px-4">
                  <i className="bi bi-info-circle me-2"></i>
                  Nasıl Çalışır?
                </button>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="card bg-white bg-opacity-10 border-0 shadow-lg text-white">
                <div className="card-body p-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="bg-success rounded-circle p-2 me-3">
                      <i className="bi bi-shield-check fs-5"></i>
                    </div>
                    <div>
                      <h5 className="mb-0 text-white">Güvenli Dönüşüm</h5>
                      <small className="text-white text-opacity-75">SSL şifrelemeli transfer</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center mb-3">
                    <div className="bg-info rounded-circle p-2 me-3">
                      <i className="bi bi-speedometer2 fs-5"></i>
                    </div>
                    <div>
                      <h5 className="mb-0 text-white">Yüksek Performans</h5>
                      <small className="text-white text-opacity-75">Bulut tabanlı dönüşüm</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    <div className="bg-warning rounded-circle p-2 me-3">
                      <i className="bi bi-gem fs-5"></i>
                    </div>
                    <div>
                      <h5 className="mb-0 text-white">Tamamen Ücretsiz</h5>
                      <small className="text-white text-opacity-75">Limit yok, gizlilik garantili</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="row g-4">
            {stats.map((stat, index) => (
              <div key={index} className="col-md-6 col-lg-3">
                <div className="text-center">
                  <div className="display-1 mb-3">{stat.icon}</div>
                  <div className="h2 fw-bold text-primary">{stat.number}</div>
                  <div className="text-secondary">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Grid Section */}
      <section id="tools" className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">
              Dönüştürme <span className="text-primary">Araçları</span>
            </h2>
            <p className="lead text-secondary">
              İhtiyacınıza uygun aracı seçin ve dosyalarınızı saniyeler içinde dönüştürün
            </p>
            <div className="d-flex justify-content-center gap-2 mt-3">
              <span className="badge bg-primary rounded-pill px-3 py-2">Popüler</span>
              <span className="badge bg-light text-dark rounded-pill px-3 py-2">Hızlı</span>
              <span className="badge bg-light text-dark rounded-pill px-3 py-2">Güvenli</span>
            </div>
          </div>

          <div className="row g-4">
            {tools.map((tool, index) => (
              <div key={index} className="col-md-6 col-lg-4">
                <Link href={tool.href} className="text-decoration-none">
                  {/* Hover efekti için inline style ve Bootstrap shadow geçişleri optimize edildi */}
                  <div 
                    className="card h-100 border-0 shadow-sm transition"
                    style={{ transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-5px)";
                      e.currentTarget.style.boxShadow = "0 1rem 3rem rgba(0,0,0,.125)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="display-1">{tool.icon}</div>
                        <span className={`badge bg-${tool.color} bg-opacity-10 text-${tool.color} border border-${tool.color} rounded-pill px-3 py-2`}>
                          {tool.badge}
                        </span>
                      </div>
                      <h3 className="h4 fw-bold mb-2 text-dark">{tool.title}</h3>
                      <p className="text-secondary mb-4">{tool.description}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className={`text-${tool.color} fw-semibold`}>
                          Dönüştür <i className="bi bi-arrow-right-short"></i>
                        </span>
                        <div className={`bg-${tool.color} bg-opacity-10 rounded-circle p-2`}>
                          <i className={`bi bi-arrow-right text-${tool.color}`}></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">
              Neden <span className="text-primary">DosyaSistemi</span>?
            </h2>
            <p className="lead text-secondary">Binlerce kullanıcının tercihi</p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="text-center p-4">
                <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                  <i className="bi bi-lightning-charge fs-1 text-primary"></i>
                </div>
                <h4 className="fw-bold mb-2">Hızlı Dönüşüm</h4>
                <p className="text-secondary">
                  Gelişmiş altyapımız sayesinde dosyalarınız saniyeler içinde dönüşür
                </p>
                <small className="text-primary">Ortalama 3 saniye ⚡</small>
              </div>
            </div>
            <div className="col-md-4">
              <div className="text-center p-4">
                <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                  <i className="bi bi-shield-lock fs-1 text-success"></i>
                </div>
                <h4 className="fw-bold mb-2">Güvenli & Gizli</h4>
                <p className="text-secondary">
                  Dosyalarınız 1 saat sonra otomatik silinir. Hiçbir veri saklanmaz
                </p>
                <small className="text-success">SSL şifreleme 🔒</small>
              </div>
            </div>
            <div className="col-md-4">
              <div className="text-center p-4">
                <div className="bg-info bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                  <i className="bi bi-infinity fs-1 text-info"></i>
                </div>
                <h4 className="fw-bold mb-2">Sınırsız Kullanım</h4>
                <p className="text-secondary">
                  Dosya boyutu sınırı yok, günlük limit yok, tamamen ücretsiz
                </p>
                <small className="text-info">100% Ücretsiz 🎯</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-5 text-white"
        style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
      >
        <div className="container text-center py-4">
          <h2 className="display-5 fw-bold mb-3">
            Dönüşüme Hazır mısınız?
          </h2>
          <p className="lead mb-4 opacity-90">
            İlk dönüşümünüzü şimdi başlatın, saniyeler içinde sonuç alın
          </p>
          <Link href="#tools" className="btn btn-light btn-lg px-5 text-decoration-none">
            <i className="bi bi-play-circle me-2"></i>
            Hemen Başlayın
          </Link>
        </div>
      </section>
    </div>
  );
}