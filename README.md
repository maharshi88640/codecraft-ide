# Code IDE

A VS Code-like IDE built with Next.js, React, and Monaco Editor that supports multiple programming languages with real-time code execution.

## ✨ Features

- 🎨 **Monaco Editor** - Professional code editor with syntax highlighting
- 🌍 **Multi-Language Support** - 16+ programming languages with boilerplate templates
- ▶️ **Code Execution** - Run code in JavaScript, Python, Java, C++, Go, Rust, and more
- 📁 **File Management** - Create, open, and delete files with proper organization
- 🖥️ **Console Output** - Real-time code execution results
- 🎨 **Modern UI** - VS Code-like dark theme interface
- 📱 **Responsive Design** - Works on desktop and mobile

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 8+

### Installation
```bash
git clone https://github.com/maharshi88640/codecraft-ide.git
cd code-ide
npm install
```

### Development
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000)

### Production Build
```bash
npm run build
npm start
```

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Using Docker
```bash
# Build the image
npm run docker:build

# Run the container
npm run docker:run
```

## 🌐 Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Application
NODE_ENV=production
PORT=3000

# Security
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT=100

# Code Execution
EXECUTION_TIMEOUT=30000
MAX_MEMORY_USAGE=512
```

## 📚 Supported Languages

| Language | Extension | Execution |
|----------|------------|------------|
| JavaScript | `.js` | ✅ |
| TypeScript | `.ts` | ✅ |
| Python | `.py` | ✅ |
| Java | `.java` | ✅ |
| C++ | `.cpp` | ✅ |
| C | `.c` | ✅ |
| C# | `.cs` | ✅ |
| Go | `.go` | ✅ |
| Rust | `.rs` | ✅ |
| PHP | `.php` | ✅ |
| Ruby | `.rb` | ✅ |
| HTML | `.html` | ⚠️ |
| CSS | `.css` | ⚠️ |
| JSON | `.json` | ⚠️ |
| SQL | `.sql` | ⚠️ |
| Shell | `.sh` | ✅ |

## 🔧 Configuration

### Next.js Configuration
- **Turbopack** enabled for faster builds
- **Security headers** for production
- **Image optimization** with WebP/AVIF support
- **CORS protection** and rate limiting
- **Compression** enabled for performance

### Production Optimizations
- **Code splitting** for faster loading
- **Tree shaking** for smaller bundles
- **Image optimization** with modern formats
- **Security headers** for protection
- **Health checks** for monitoring

## 📊 Monitoring

### Health Check
```bash
curl http://localhost:3000/api/health
```

### API Endpoints
- `GET /api/health` - Application health status
- `POST /api/execute` - Code execution endpoint

## 🔒 Security Features

- **CORS Protection** - Configurable origins
- **Security Headers** - X-Frame-Options, CSP, etc.
- **Rate Limiting** - Request throttling
- **Input Validation** - Code execution sandboxing
- **No Server-Side Secrets** - Client-side only

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🆘 Support

- 📧 [Issues](https://github.com/maharshi88640/codecraft-ide/issues) - Bug reports and feature requests
- 📖 [Documentation](https://github.com/maharshi88640/codecraft-ide/wiki) - Additional documentation
- 💬 [Discussions](https://github.com/maharshi88640/codecraft-ide/discussions) - Community support

---

Built with ❤️ using [Next.js](https://nextjs.org/) and [Monaco Editor](https://microsoft.github.io/monaco-editor/)
