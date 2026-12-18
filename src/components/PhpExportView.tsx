import { useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode2, FolderArchive } from 'lucide-react';

import indexPhp from '../../php-kantin/index.php?raw';
import adminPhp from '../../php-kantin/admin.php?raw';
import apiPhp from '../../php-kantin/api.php?raw';
import configPhp from '../../php-kantin/config.php?raw';
import databaseSql from '../../php-kantin/database.sql?raw';
import styleCss from '../../php-kantin/style.css?raw';
import scriptJs from '../../php-kantin/script.js?raw';
import readmeMd from '../../php-kantin/README.md?raw';

interface SourceFile {
  name: string;
  role: string;
  language: string;
  content: string;
}

const SOURCE_FILES: SourceFile[] = [
  {
    name: 'index.php',
    role: 'Halaman utama & katalog menu',
    language: 'PHP / HTML',
    content: indexPhp,
  },
  {
    name: 'admin.php',
    role: 'Login & panel kelola kantin',
    language: 'PHP / HTML',
    content: adminPhp,
  },
  {
    name: 'api.php',
    role: 'Endpoint JSON pesanan & pelacakan',
    language: 'PHP',
    content: apiPhp,
  },
  {
    name: 'config.php',
    role: 'Konfigurasi JSON / MySQL & CSRF',
    language: 'PHP',
    content: configPhp,
  },
  {
    name: 'database.sql',
    role: 'Skema tabel MySQL & data awal',
    language: 'SQL',
    content: databaseSql,
  },
  {
    name: 'style.css',
    role: 'Gaya tampilan responsif',
    language: 'CSS',
    content: styleCss,
  },
  {
    name: 'script.js',
    role: 'Keranjang, filter & fetch API',
    language: 'JavaScript',
    content: scriptJs,
  },
  {
    name: 'README.md',
    role: 'Panduan instalasi XAMPP & Laragon',
    language: 'Markdown',
    content: readmeMd,
  },
];

interface PhpExportViewProps {
  onNotify: (message: string) => void;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PhpExportView({ onNotify }: PhpExportViewProps) {
  const [selectedName, setSelectedName] = useState(SOURCE_FILES[0].name);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  const activeFile =
    SOURCE_FILES.find((file) => file.name === selectedName) ?? SOURCE_FILES[0];
  const lineCount = activeFile.content.split('\n').length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedName(activeFile.name);
      onNotify(`${activeFile.name} disalin ke papan klip.`);
      window.setTimeout(() => {
        setCopiedName((prev) => (prev === activeFile.name ? null : prev));
      }, 2000);
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan sorot dan salin manual.');
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, activeFile.name);
    onNotify(`Mengunduh ${activeFile.name}.`);
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('kantin-selasar');
      if (!folder) throw new Error('Folder gagal dibuat');
      SOURCE_FILES.forEach((file) => {
        folder.file(file.name, file.content);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(blob, 'kantin-selasar-php.zip');
      onNotify('Paket kantin-selasar-php.zip berhasil diunduh.');
    } catch {
      onNotify('Gagal membuat arsip ZIP.');
    } finally {
      setZipping(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2E5E2]">
        <div className="max-w-2xl">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#141816]">
            Kode Sumber PHP, HTML, CSS &amp; JS
          </h1>
          <p className="mt-2 text-sm text-[#525B56] leading-relaxed">
            Pratinjau langsung aplikasi ini berjalan di browser menggunakan React karena lingkungan ini tidak menyertakan server PHP. Di bawah ini tersedia paket kode PHP murni yang siap dijalankan di XAMPP, Laragon, atau server PHP bawaan.
          </p>
        </div>

        <button
          type="button"
          disabled={zipping}
          onClick={handleDownloadZip}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-11 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <FolderArchive className="w-4 h-4" aria-hidden="true" />
          <span>{zipping ? 'Menyiapkan arsip...' : 'Unduh Semua (.zip)'}</span>
        </button>
      </div>

      {/* 3-step editorial guide */}
      <div className="mt-6 border-b border-[#E2E5E2] pb-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <p className="font-display text-base font-semibold text-[#141816]">
            01. Ekstrak ke folder server
          </p>
          <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
            Simpan folder <span className="font-mono text-[#141816]">kantin-selasar</span> ke dalam{' '}
            <span className="font-mono text-[#141816]">htdocs</span> (XAMPP) atau{' '}
            <span className="font-mono text-[#141816]">www</span> (Laragon).
          </p>
        </div>
        <div>
          <p className="font-display text-base font-semibold text-[#141816]">
            02. Buka langsung di browser
          </p>
          <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
            Akses <span className="font-mono text-[#141816]">localhost/kantin-selasar</span>. Mode awal memakai JSON sehingga langsung berjalan tanpa impor database.
          </p>
        </div>
        <div>
          <p className="font-display text-base font-semibold text-[#141816]">
            03. Opsional: hubungkan MySQL
          </p>
          <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
            Impor <span className="font-mono text-[#141816]">database.sql</span> via phpMyAdmin, lalu ubah{' '}
            <span className="font-mono text-[#141816]">STORAGE_MODE</span> menjadi{' '}
            <span className="font-mono text-[#141816]">&apos;mysql&apos;</span> di <span className="font-mono text-[#141816]">config.php</span>.
          </p>
        </div>
      </div>

      {/* File explorer + viewer */}
      <div className="mt-8 bg-white border border-[#E2E5E2] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <aside
          aria-label="Daftar berkas sumber PHP"
          className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E2E5E2] bg-[#F7F8F7]/60"
        >
          <div className="px-4 py-3 border-b border-[#E2E5E2] text-xs font-semibold text-[#525B56]">
            {SOURCE_FILES.length} Berkas
          </div>
          <ul className="divide-y divide-[#EFEFEE] max-h-[260px] lg:max-h-[620px] overflow-y-auto">
            {SOURCE_FILES.map((file) => {
              const active = file.name === activeFile.name;
              const lines = file.content.split('\n').length;
              return (
                <li key={file.name}>
                  <button
                    type="button"
                    onClick={() => setSelectedName(file.name)}
                    className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 ${
                      active ? 'bg-white' : 'hover:bg-white/70'
                    }`}
                  >
                    <FileCode2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-[#14532D]' : 'text-[#525B56]/70'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-mono text-xs sm:text-sm truncate ${
                          active ? 'font-medium text-[#14532D]' : 'text-[#141816]'
                        }`}
                      >
                        {file.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#525B56] truncate">{file.role}</p>
                      <p className="mt-0.5 text-[11px] text-[#525B56]/80 tabular-nums">
                        {file.language} · {lines} baris
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 flex flex-col min-w-0">
          <div className="px-4 sm:px-5 py-3 border-b border-[#E2E5E2] flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <p className="font-mono text-sm font-medium text-[#141816] truncate">
                {activeFile.name}
              </p>
              <p className="text-xs text-[#525B56] tabular-nums">
                {activeFile.role} · {lineCount} baris
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-9 rounded-lg border border-[#E2E5E2] hover:border-[#141816] text-xs font-semibold text-[#141816] transition-colors whitespace-nowrap"
              >
                {copiedName === activeFile.name ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin Kode</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-9 rounded-lg border border-[#E2E5E2] hover:border-[#141816] text-xs font-semibold text-[#141816] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Unduh File</span>
              </button>
            </div>
          </div>

          <pre className="p-4 sm:p-5 bg-[#141816] text-[#ECEFEA] font-mono text-xs leading-relaxed overflow-auto max-h-[560px] flex-1">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
