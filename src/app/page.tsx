// C:\Users\sifre\Desktop\dosyasistemi\dosyasistemi\src\app\page.tsx


"use client";

import Link from "next/link";

export default function HomePage() {
  const tools = [
    {
      title: "Word → PDF",
      description: "Word belgelerinizi PDF formatına dönüştürün",
      icon: "📄",
      href: "/word-to-pdf",
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "PDF → Word",
      description: "PDF belgelerinizi düzenlenebilir Word formatına çevirin",
      icon: "📝",
      href: "/pdf-to-word",
      color: "from-green-500 to-green-600",
    },
    {
      title: "JPG → PDF",
      description: "JPG resimlerinizi tek bir PDF dosyasında birleştirin",
      icon: "🖼️",
      href: "/jpg-to-pdf",
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "PDF Ayır",
      description: "PDF dosyanızı boyutuna göre parçalara ayırın",
      icon: "✂️",
      href: "/pdf-ayir",
      color: "from-orange-500 to-orange-600",
    },
    {
      title: "PDF Küçült",
      description: "PDF dosyanızın boyutunu sıkıştırarak küçültün",
      icon: "🗜️",
      href: "/pdf-kucult",
      color: "from-red-500 to-red-600",
    },
    {
      title: "Excel → PDF",
      description: "Excel tablolarınızı PDF formatına dönüştürün",
      icon: "📊",
      href: "/excel-to-pdf",
      color: "from-gray-400 to-gray-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Tools Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="group relative bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`h-2 bg-linear-to-r ${tool.color}`} />
              <div className="p-6">
                <div className="text-5xl mb-4">{tool.icon}</div>
                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {tool.title}
                </h2>
                <p className="text-gray-600">
                  {tool.description}
                </p>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white border-t border-b">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Neden DosyaSistemi?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Hızlı Dönüşüm</h3>
              <p className="text-gray-600">
                Saniyeler içinde dosyalarınızı dönüştürün
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Güvenli</h3>
              <p className="text-gray-600">
                Dosyalarınız sunucuda kalıcı olarak saklanmaz
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Ücretsiz</h3>
              <p className="text-gray-600">
                Tüm özellikleri ücretsiz kullanın
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}