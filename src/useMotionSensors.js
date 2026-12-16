import { useCallback, useEffect, useRef, useState } from 'react'

const clamp = (v) => Math.max(-1, Math.min(1, v))

/**
 * Tilt (device orientation) + shake (device motion).
 * On a computer, the mouse acts as "tilt" so it still works.
 * iPhone needs a button tap to ask permission, and the site must be on https.
 */
export function useMotionSensors(onShake) {
  const tilt = useRef({ x: 0, y: 0 })
  const [enabled, setEnabled] = useState(false)
  const [needsPermission] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.DeviceOrientationEvent?.requestPermission === 'function'
  )
  const shakeRef = useRef(onShake)
  shakeRef.current = onShake

  // Mouse fallback for desktop
  useEffect(() => {
    const onMove = (e) => {
      if (enabled) return
      tilt.current.x = clamp((e.clientX / window.innerWidth) * 2 - 1)
      tilt.current.y = clamp((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    let last = null
    let lastShake = 0

    const onOrient = (e) => {
      if (e.gamma == null) return
      tilt.current.x = clamp(e.gamma / 40) // left / right
      tilt.current.y = clamp((e.beta - 45) / 40) // phone held at ~45°
    }
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity
      if (!a || a.x == null) return
      if (last) {
        const delta =
          Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z)
        const now = Date.now()
        if (delta > 28 && now - lastShake > 900) {
          lastShake = now
          shakeRef.current?.()
        }
      }
      last = { x: a.x, y: a.y, z: a.z }
    }
    window.addEventListener('deviceorientation', onOrient)
    window.addEventListener('devicemotion', onMotion)
    return () => {
      window.removeEventListener('deviceorientation', onOrient)
      window.removeEventListener('devicemotion', onMotion)
    }
  }, [enabled])

  const enable = useCallback(async () => {
    try {
      if (needsPermission) {
        const a = await window.DeviceOrientationEvent.requestPermission()
        const b = await window.DeviceMotionEvent?.requestPermission?.()
        if (a !== 'granted' && b !== 'granted') return false
      }
      if (!('DeviceOrientationEvent' in window)) return false
      setEnabled(true)
      return true
    } catch {
      return false
    }
  }, [needsPermission])

  return { tilt, enabled, enable, needsPermission }
}
