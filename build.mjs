import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { build } from 'vite'
import { projects } from './projects.js'

// Cloudflare Pages accepts up to 25 MiB per static file. Only the build output
// is repackaged. The source MP4s remain usable by the local development server.
const limit = 25 * 1024 ** 2
const streams = projects.map(project => String(project.id)).filter(id =>
  statSync(`public/media/${id}.mp4`).size > limit
)
await build({
  define: { 'import.meta.env.VITE_STREAM_IDS': JSON.stringify(streams.join(',')) }
})

for (const id of streams) {
  const mp4 = resolve(`dist/media/${id}.mp4`)
  const dir = resolve(`dist/media/streams/${id}`)
  mkdirSync(dir, { recursive: true })
  execFileSync(ffmpeg.path, [
    '-nostdin', '-loglevel', 'error', '-i', mp4,
    '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy',
    '-f', 'hls', '-hls_segment_type', 'mpegts', '-hls_time', '5',
    '-hls_playlist_type', 'vod', '-hls_flags', 'independent_segments',
    '-hls_segment_filename', 'part-%04d.ts', 'index.m3u8'
  ], { cwd: dir, stdio: 'inherit' })
  const parts = readdirSync(dir).filter(file => file.endsWith('.ts'))
  if (!parts.length || parts.some(file => statSync(resolve(dir, file)).size < 188)) {
    throw new Error(`Invalid stream for ${id}`)
  }
  unlinkSync(mp4)
}

for (const file of readdirSync('dist', { recursive: true })) {
  if (statSync(resolve('dist', file)).size > limit) {
    throw new Error(`${file} exceeds the Cloudflare Pages 25 MiB limit`)
  }
}
console.log(`Cloudflare Pages build ready. ${streams.length} HLS videos.`)
