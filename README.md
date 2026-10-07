# 🧠 Analisis Sentimen Indonesia (AI)

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg?logo=python&logoColor=white)](https://www.python.org)
[![Flask](https://img.shields.io/badge/Flask-Web%20Framework-black.svg?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-Machine%20Learning-EE4C2C.svg?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![HuggingFace](https://img.shields.io/badge/HuggingFace-Transformers-FFD21E.svg?logo=huggingface&logoColor=black)](https://huggingface.co/)

> **Aplikasi web AI interaktif untuk mendeteksi emosi di balik teks ulasan berbahasa Indonesia menggunakan model *IndoBERT* (RoBERTa).**

Proyek ini dibangun sebagai demonstrasi implementasi *Natural Language Processing* (NLP) dalam ekosistem web modern. Aplikasi ini mampu menganalisis ulasan teks pengguna dan mengkategorikannya menjadi **Positif**, **Netral**, atau **Negatif** secara *real-time*, lengkap dengan *Dashboard Analitik* komprehensif.

---

## ✨ Fitur Utama

- **🤖 Akurasi AI Tinggi**: Menggunakan *pre-trained model* `w11wo/indonesian-roberta-base-sentiment-classifier` yang telah dioptimalkan untuk bahasa gaul dan formal Indonesia.
- **⚡ Lazy Loading Model**: Waktu *boot* server instan. Model AI berukuran ratusan MB hanya dimuat ke memori saat pertama kali dibutuhkan, menghemat *resources* sistem secara masif.
- **🛡️ Profanity Filter**: Logika *fallback* otomatis yang langsung mendeteksi dan melabeli kata-kata kasar (profan) sebagai sentimen negatif.
- **📊 Dashboard Analitik & Visualisasi**:
  - **Doughnut Charts** interaktif (Chart.js) untuk distribusi skor *confidence* model.
  - **Wordcloud Dinamis** yang mengekstrak intisari kata dari sentimen Positif vs Negatif.
- **🎨 UI/UX Responsif & Emosional**:
  - *Dynamic Theming*: Palet warna UI dan *state* akan berubah secara adaptif berdasarkan hasil emosi kalimat (hijau untuk positif, merah untuk negatif).
  - *Chat-Style Layout*: Input form berada di bawah hasil untuk kemudahan mengetik ulang tanpa harus men-scroll.

---

## 📸 Preview UI

<!-- 📌 PANDUAN: Ganti URL di bawah ini dengan path screenshot atau GIF proyek Anda -->
![Preview Aplikasi](docs/preview.gif) 
*(Ganti placeholder ini dengan GIF/Screenshot saat Anda mengetik ulasan dan hasilnya muncul)*

---

## 🚀 Panduan Instalasi (Local Development)

Ikuti langkah-langkah di bawah ini untuk menjalankan proyek ini di mesin lokal Anda.

### 1. Clone Repositori
```bash
git clone https://github.com/username-anda/sentimen-analisis-indo.git
cd sentimen-analisis-indo
```

### 2. Setup Virtual Environment
Sangat disarankan menggunakan *virtual environment* agar dependensi terisolasi.
```bash
python -m venv venv
# Pengguna Windows:
venv\Scripts\activate
# Pengguna Mac/Linux:
source venv/bin/activate
```

### 3. Install Dependensi
Instal *library* esensial (atau gunakan `requirements.txt` jika tersedia):
```bash
pip install Flask Flask-SQLAlchemy transformers torch wordcloud
```
*(Catatan: PyTorch akan mengunduh file inti ML berukuran cukup besar. Gunakan `--no-binary sqlalchemy sqlalchemy` jika Anda mengalami kendala "DLL Load Failed" di Windows pada SQLAlchemy).*

### 4. Jalankan Aplikasi
```bash
python app.py
```
Aplikasi akan langsung berjalan secara instan! Buka **http://127.0.0.1:5000** di browser Anda.
*Catatan: Pemuatan halaman analisis (klik "Analisis Sekarang") pertama kali akan memakan waktu beberapa detik karena sistem sedang menarik model ML ke dalam memori perangkat.*

---

## 🏗️ Arsitektur & Poin Pembelajaran

- **Teknik Lazy Loading**: Mengatasi masalah performa `debug=True` Flask yang memicu *double-instantiation* pada model raksasa. Model hanya dipanggil lewat fungsi `load_model()` tepat sebelum inferensi AI terjadi.
- **Data Pipeline Ringan**: *Wordcloud* dan *Confidence Chart* dibangun dari sisi *backend* secara *on-the-fly* (berjalan saat itu juga) tanpa perlu *setup* database analitik yang rumit. Data dikirim ke sisi klien (JS) menggunakan format JSON.
- **Modern UI & Micro-interactions**: Desain *front-end* menerapkan transisi CSS yang halus serta konsep *skeleton loader* yang mencegah efek "menggantung" (freeze) pada UI saat *backend* sedang menghitung probabilitas matriks AI.

---
💡 *Dikembangkan untuk Portofolio - Mata Kuliah Kecerdasan Buatan (AI)*
