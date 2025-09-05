#!/usr/bin/env node
const OpenAI = require("openai");
const readline = require("readline");
const chalk = require("chalk");
const process = require("process");
const fs = require("fs");
const path = require("path");

// Konfigurasi OpenAI
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost", 
    "X-Title": "Rin-CLI"
  },
});

// Memory untuk menyimpan riwayat percakapan
let conversationHistory = [];
const MAX_HISTORY = 20; // Batasi history untuk performa

// Konfigurasi readline
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: chalk.green("Rin> ")
});

// Animasi loading
class LoadingAnimation {
  constructor(text = "Thinking") {
    this.text = text;
    this.frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
    this.currentFrame = 0;
    this.interval = null;
  }

  start() {
    this.interval = setInterval(() => {
      process.stdout.write(`\r${chalk.cyan(this.frames[this.currentFrame])} ${this.text}...`);
      this.currentFrame = (this.currentFrame + 1) % this.frames.length;
    }, 100);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      process.stdout.write('\r' + ' '.repeat(50) + '\r'); // Clear line
    }
  }
}

// Fungsi untuk membaca file
function readFile(filePath) {
  try {
    const fullPath = path.resolve(filePath);
    
    if (!fs.existsSync(fullPath)) {
      return { error: `File tidak ditemukan: ${filePath}` };
    }

    const stats = fs.statSync(fullPath);
    if (!stats.isFile()) {
      return { error: `Path bukan file: ${filePath}` };
    }

    // Batasi ukuran file (max 1MB)
    if (stats.size > 1024 * 1024) {
      return { error: `File terlalu besar (max 1MB): ${filePath}` };
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    const extension = path.extname(fullPath).toLowerCase();
    
    return {
      success: true,
      content,
      extension,
      path: fullPath,
      size: stats.size
    };
  } catch (error) {
    return { error: `Error membaca file: ${error.message}` };
  }
}

// Fungsi untuk mendeteksi perintah file
function parseFileCommand(input) {
  // Pattern untuk perintah baca file
  const filePatterns = [
    /^(?:baca|read|file|open)\s+(.+)/i,
    /^(.+\.(?:js|py|html|css|json|md|txt|yaml|yml|xml|sql|php|cpp|c|java|go|rs|ts|jsx|tsx|vue|svelte))\s*$/i
  ];

  for (const pattern of filePatterns) {
    const match = input.match(pattern);
    if (match) {
      return { isFileCommand: true, filePath: match[1].trim() };
    }
  }

  return { isFileCommand: false };
}

// Fungsi untuk memformat konten file
function formatFileContent(fileData, userQuery) {
  const { content, extension, path: filePath, size } = fileData;
  
  let formattedContent = `📁 **File:** ${filePath}\n`;
  formattedContent += `📏 **Size:** ${size} bytes\n`;
  formattedContent += `🔧 **Type:** ${extension || 'unknown'}\n\n`;
  
  // Jika file code, tambahkan syntax highlighting info
  const codeExtensions = ['.js', '.py', '.html', '.css', '.json', '.ts', '.jsx', '.tsx', '.php', '.cpp', '.c', '.java', '.go', '.rs'];
  if (codeExtensions.includes(extension)) {
    formattedContent += `**Code Analysis:**\n`;
  }
  
  formattedContent += `\`\`\`${extension.slice(1) || 'text'}\n${content}\n\`\`\`\n\n`;
  
  if (userQuery && !userQuery.match(/^(?:baca|read|file|open)/i)) {
    formattedContent += `**User Question:** ${userQuery}`;
  }
  
  return formattedContent;
}

// Fungsi untuk mengelola memory
function addToHistory(role, content) {
  conversationHistory.push({ role, content });
  
  // Batasi history, tapi pertahankan pesan sistem
  if (conversationHistory.length > MAX_HISTORY) {
    conversationHistory = conversationHistory.slice(-MAX_HISTORY);
  }
}

function getFormattedHistory() {
  // System message
  const systemMessage = {
    role: "system",
    content: `Kamu adalah Ririn, AI assistant yang cerdas dan helpful. Kamu bisa:
- Menjawab pertanyaan umum
- Menganalisis code dan file
- Memberikan saran programming
- Membantu debugging
- Menjelaskan konsep teknis
- Menulis dan mengedit code
- Memberikan solusi optimasi

Selalu jawab dalam bahasa Indonesia yang santai tapi informatif. Jika ada code, berikan analisis yang detail.

Untuk editing file, berikan response dalam format:
\`\`\`IMPROVED_CODE
[kode yang sudah diperbaiki]
\`\`\`
Lalu jelaskan perubahannya.`
  };

  return [systemMessage, ...conversationHistory];
}


// Fungsi untuk menampilkan help
function showHelp() {
  console.log(chalk.cyan("\n🚀 Ririn CLI AI - Commands:"));
  console.log(chalk.yellow("  Percakapan biasa    : Langsung ketik pertanyaan"));
  console.log(chalk.yellow("  Baca file          : baca <path/to/file>"));
  console.log(chalk.yellow("  Baca code          : <file.js> atau read <file.py>"));
  console.log(chalk.yellow("  Clear history      : clear"));
  console.log(chalk.yellow("  Lihat history      : history"));
  console.log(chalk.yellow("  Help               : help"));
  console.log(chalk.yellow("  Exit               : exit"));
  console.log(chalk.gray("\nContoh:"));
  console.log(chalk.gray("  baca package.json"));
  console.log(chalk.gray("  app.js"));
  console.log(chalk.gray("  jelaskan function ini: main.py"));
  console.log();
}

// Fungsi untuk menampilkan history
function showHistory() {
  console.log(chalk.cyan("\n📚 Riwayat Percakapan:"));
  if (conversationHistory.length === 0) {
    console.log(chalk.gray("  (belum ada percakapan)"));
  } else {
    conversationHistory.forEach((msg, i) => {
      const role = msg.role === 'user' ? '👤' : '🤖';
      const preview = msg.content.substring(0, 100) + (msg.content.length > 100 ? '...' : '');
      console.log(chalk.gray(`  ${i + 1}. ${role} ${preview}`));
    });
  }
  console.log();
}

// Banner startup
console.log(chalk.cyan.bold(`
╔══════════════════════════════════╗
║        🤖 Ririn CLI AI v2.0       ║
║     Enhanced with Memory & AI    ║
╚══════════════════════════════════╝`));

console.log(chalk.green("✅ Connected to GLM-4.5-Air"));
console.log(chalk.yellow("💡 Ketik 'help' untuk melihat commands, 'exit' untuk keluar\n"));

rl.prompt();

rl.on("line", async (line) => {
  const input = line.trim();
  
  // Handle exit
  if (input.toLowerCase() === "exit") {
    console.log(chalk.yellow("👋 Sampai jumpa! Terima kasih sudah menggunakan Ririn CLI"));
    process.exit(0);
  }

  // Handle help
  if (input.toLowerCase() === "help") {
    showHelp();
    rl.prompt();
    return;
  }

  // Handle clear history
  if (input.toLowerCase() === "clear") {
    conversationHistory = [];
    console.log(chalk.green("🧹 History dibersihkan!"));
    rl.prompt();
    return;
  }

  // Handle show history
  if (input.toLowerCase() === "history") {
    showHistory();
    rl.prompt();
    return;
  }

  // Handle empty input
  if (!input) {
    rl.prompt();
    return;
  }

  // Parse untuk file command
  const fileCommand = parseFileCommand(input);
  let messageContent = input;

  if (fileCommand.isFileCommand) {
    const fileData = readFile(fileCommand.filePath);
    
    if (fileData.error) {
      console.log(chalk.red("❌ Error:"), fileData.error);
      rl.prompt();
      return;
    }

    // Format konten file untuk AI
    messageContent = formatFileContent(fileData, input);
    console.log(chalk.blue("📖 File berhasil dibaca:"), chalk.gray(fileData.path));
  }

  // Mulai loading animation
  const loader = new LoadingAnimation("Ririn sedang berpikir");
  loader.start();

  try {
    // Tambahkan ke history
    addToHistory("user", messageContent);

    // Buat request ke AI
    const completion = await openai.chat.completions.create({
      model: "z-ai/glm-4.5-air:free",
      messages: getFormattedHistory(),
      temperature: 0.7,
      max_tokens: 2000
    });

    // Stop loading
    loader.stop();

    const reply = completion.choices[0].message?.content;
    
    if (reply) {
      // Tambahkan response ke history
      addToHistory("assistant", reply);
      
      console.log(chalk.blue("🤖 Ririn:"), reply);
    } else {
      console.log(chalk.red("❌ Tidak ada response dari AI"));
    }

  } catch (err) {
    loader.stop();
    console.error(chalk.red("❌ Error:"), err.message || err);
  }

  rl.prompt();
});

// Handle Ctrl+C
rl.on("SIGINT", () => {
  console.log(chalk.yellow("\n\n👋 Sampai jumpa! Terima kasih sudah menggunakan Ririn CLI"));
  process.exit(0);
});

// Handle unexpected errors
process.on('uncaughtException', (error) => {
  console.error(chalk.red('\n❌ Unexpected error:'), error.message);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error(chalk.red('\n❌ Unhandled promise rejection:'), error.message);
});