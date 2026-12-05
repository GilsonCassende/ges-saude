import fs from 'node:fs'
import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const config = {
  output: 'standalone',
  agentRules: false,
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 1, agentUpgrade: false },
  webpack(config, { dev }) {
    // Evita picos de memória/IO do cache de compilação neste ambiente local limitado.
    if (!dev) config.cache = false
    if (!dev && process.env.GES_BUILD_DIAGNOSTICS === 'true') {
      config.plugins.push({
        apply(compiler) {
          compiler.hooks.done.tap('GesBuildDiagnostics', (stats) => {
            fs.mkdirSync('.local/build-diagnostics', { recursive: true, mode: 0o700 })
            fs.writeFileSync(
              `.local/build-diagnostics/${compiler.name || 'webpack'}.json`,
              JSON.stringify(
                stats.compilation.warnings.map((w) => ({
                  name: w.name,
                  message: w.message,
                  details: w.details,
                  module: w.module?.resource,
                })),
                null,
                2,
              ),
              { mode: 0o600 },
            )
          })
        },
      })
    }
    return config
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(process.env.ALLOW_INDEXING !== 'true'
            ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
            : []),
        ],
      },
    ]
  },
}

export default withPayload(config)
