import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { cfImage, imagePresets, isTransformable, optionsSegment } from './cloudflare-image'
import cloudflareLoader from './image-loader'

const ASSET = 'https://assets.svef.is'
const PHOTO = `${ASSET}/media/stjorn-2026.jpg`

describe('cloudflare image transformations', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_ASSET_URL', `${ASSET}/`)
    vi.stubEnv('NEXT_PUBLIC_IMAGE_TRANSFORMS', 'on')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('rewrites a media URL on the asset domain into a /cdn-cgi/image URL', () => {
    expect(cfImage(PHOTO, { width: 800, quality: 80, format: 'auto' })).toBe(
      `${ASSET}/cdn-cgi/image/w=800,q=80,f=auto/media/stjorn-2026.jpg`,
    )
  })

  it('maps option names to Cloudflare parameters and drops undefined ones', () => {
    expect(optionsSegment({ width: 400, height: undefined, fit: 'cover', gravity: 'face' })).toBe(
      'w=400,fit=cover,g=face',
    )
  })

  it('applies a preset', () => {
    expect(cfImage(PHOTO, imagePresets.og)).toBe(
      `${ASSET}/cdn-cgi/image/w=1200,h=630,fit=cover,f=jpeg,q=85/media/stjorn-2026.jpg`,
    )
  })

  it('returns the URL unchanged without options', () => {
    expect(cfImage(PHOTO)).toBe(PHOTO)
  })

  it('returns null for a missing URL', () => {
    expect(cfImage(null, { width: 400 })).toBeNull()
    expect(cfImage(undefined, { width: 400 })).toBeNull()
  })

  it.each([
    ['a file in public/', '/brand/svef-logo.png'],
    ["Payload's own route, used locally without a bucket", '/api/media/file/photo.jpg'],
    ['another host', 'https://example.com/photo.jpg'],
    ['a host that merely starts with the asset domain', 'https://assets.svef.is.evil.example/x.jpg'],
  ])('leaves %s untouched', (_label, url) => {
    expect(isTransformable(url)).toBe(false)
    expect(cfImage(url, { width: 400 })).toBe(url)
  })

  it('leaves everything untouched until transformations are switched on, since they 404 when off', () => {
    vi.stubEnv('NEXT_PUBLIC_IMAGE_TRANSFORMS', '')
    expect(cfImage(PHOTO, { width: 800 })).toBe(PHOTO)
  })

  it('leaves everything untouched with no asset domain configured', () => {
    vi.stubEnv('NEXT_PUBLIC_ASSET_URL', '')
    expect(cfImage(PHOTO, { width: 800 })).toBe(PHOTO)
  })
})

describe('next/image loader', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('asks Cloudflare for the requested width, quality and an automatic format', () => {
    vi.stubEnv('NEXT_PUBLIC_ASSET_URL', ASSET)
    vi.stubEnv('NEXT_PUBLIC_IMAGE_TRANSFORMS', 'on')
    expect(cloudflareLoader({ src: PHOTO, width: 640, quality: 75 })).toBe(
      `${ASSET}/cdn-cgi/image/w=640,q=75,f=auto/media/stjorn-2026.jpg`,
    )
    expect(cloudflareLoader({ src: PHOTO, width: 640 })).toContain('q=80')
  })

  it('passes anything else through as it is', () => {
    vi.stubEnv('NEXT_PUBLIC_ASSET_URL', ASSET)
    vi.stubEnv('NEXT_PUBLIC_IMAGE_TRANSFORMS', 'on')
    expect(cloudflareLoader({ src: '/api/media/file/dev-fixture-photo-1.jpg', width: 640 })).toBe(
      '/api/media/file/dev-fixture-photo-1.jpg',
    )
  })
})
