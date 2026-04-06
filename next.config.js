/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['monaco-editor'],
  turbopack: {},
  allowedDevOrigins: ['127.0.0.1'],
}

module.exports = nextConfig
