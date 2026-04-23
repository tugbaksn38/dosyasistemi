# C:\Users\sifre\Desktop\dosyasistemi\python_worker\app.py

from flask import Flask, request, send_file # type: ignore 
from flask_cors import CORS # type: ignore
from pdf2docx import Converter # type: ignore
import os
import tempfile

app = Flask(__name__)
CORS(app)

@app.route("/convert/pdf-to-word", methods=["POST"])
def pdf_to_word():
    try:
        if "file" not in request.files:
            return {"error": "Dosya bulunamadı"}, 400

        pdf_file = request.files["file"]
        
        # Geçici PDF dosyası oluştur
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_pdf:
            pdf_file.save(tmp_pdf.name)
            pdf_path = tmp_pdf.name
        
        # Geçici çıktı dosyası
        with tempfile.NamedTemporaryFile(delete=False, suffix='.docx') as tmp_docx:
            output_path = tmp_docx.name
        
        # Dönüştür
        cv = Converter(pdf_path)
        cv.convert(output_path, start=0, end=None)
        cv.close()
        
        # Dosyayı gönder
        return send_file(
            output_path,
            mimetype="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            as_attachment=True,
            download_name="converted.docx"
        )
    
    except Exception as e:
        return {"error": str(e)}, 500
    
    finally:
        # Geçici dosyaları temizle
        try:
            os.unlink(pdf_path)
            os.unlink(output_path)
        except:
            pass

if __name__ == "__main__":
    app.run(host='127.0.0.1', port=5001, debug=True)