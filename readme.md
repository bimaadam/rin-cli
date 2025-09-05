# Rin-CLI AI

Sebuah CLI (Command Line Interface) AI yang powerful dan user-friendly untuk berinteraksi dengan AI melalui terminal. Rin-CLI memungkinkan Anda untuk berbicara dengan AI, membaca dan menganalisis file, serta mendapatkan jawaban atas pertanyaan Anda dengan mudah.

## Fitur

- 🤖 **Integrasi AI**: Terhubung dengan model AI melalui OpenRouter
- 📖 **File Analysis**: Baca dan analisis file dengan berbagai ekstensi
- 💾 **Memory System**: Menyimpan riwayat percakapan (dibatasi untuk performa)
- 🎨 **Beautiful UI**: Antarmuka yang menarik dengan animasi dan warna
- 🔄 **Multiple Commands**: Berbagai perintah untuk navigasi dan interaksi
- ⌨️ **Keyboard Shortcuts**: Mendukung Ctrl+C untuk keluar

## Prasyarat

- Node.js (versi 14 atau lebih tinggi)
- OpenRouter API Key

## Instalasi

1. Clone repositori ini:
```bash
git clone https://github.com/bimaadam/rin-cli.git
```

2. Masuk ke direktori proyek:
```bash
cd rin-cli
```

3. Install dependencies:
```bash
npm install
```

4. Set up environment variable:
```bash
export OPENROUTER_API_KEY='your_api_key_here'
```

Atau untuk Windows:
```cmd
set OPENROUTER_API_KEY=your_api_key_here
```

## Cara Penggunaan

1. Jalankan aplikasi:
```bash
node index.js
```

2. Ikuti petunjuk di terminal untuk mulai berinteraksi dengan AI

### Perintah yang Tersedia

- **Percakapan biasa**: Langsung ketik pertanyaan Anda
- **Baca file**: `baca <path/to/file>` atau `read <file>`
- **Baca code**: `<file.js>` atau `read <file.py>`
- **Clear history**: `clear` - Menghapus riwayat percakapan
- **Lihat history**: `history` - Menampilkan riwayat percakapan
- **Help**: `help` - Menampilkan bantuan
- **Exit**: `exit` - Keluar dari aplikasi

### Contoh Penggunaan

```bash
# Membaca file
baca package.json

# Analisis kode
app.js

# Tanya-tanya
jelaskan tentang React hooks

# Lihat riwayat
history

# Bersihkan riwayat
clear
```

## Struktur Proyek

```
rin-cli/
├── index.js          # File utama aplikasi
├── package.json      # File konfigasi npm
├── README.md         # File dokumentasi ini
└── .env.example      # Contoh file environment variables
```

## Konfigurasi

Anda dapat mengubah konfigurasi utama di file `index.js`:

- `MAX_HISTORY`: Jumlah maksimal riwayat percakapan yang disimpan (default: 20)
- Model AI: Saat ini menggunakan "z-ai/glm-4.5-air:free"
- Ukuran maksimal file: 1MB (dapat diubah di fungsi `readFile`)

## Troubleshooting

- **API Key Error**: Pastikan Anda telah menyetel OPENROUTER_API_KEY dengan benar
- **File Not Found**: Periksa kembali path file Anda
- **Connection Error**: Periksa koneksi internet Anda

## Kontribusi

Kontribusi selalu diterima! Silakan buat [issue](https://github.com/bimaadam/rin-cli/issues) atau kirim [pull request](https://github.com/bimaadam/rin-cli/pulls).

1. Fork repositori ini
2. Buat fitur branch (`git checkout -b feature/amazing-feature`)
3. Commit perubahan Anda (`git commit -m 'Add some amazing feature'`)
4. Push ke branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - lihat [LICENSE](LICENSE) file untuk detail.

## Dependencies

- **openai**: Untuk terhubung dengan API AI
- **readline**: Untuk interaksi command line
- **chalk**: Untuk styling output di terminal
- **fs & path**: Modul Node.js built-in untuk manipulasi file

## Credit

Dibuat dengan ❤️ oleh [Your Name](https://github.com/bimaadam)
```