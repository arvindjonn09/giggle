import { useCallback, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import Blob from './Blob'
import { useMotionSensors } from './useMotionSensors'
import { boing, giggle } from './sound'
import { HER_NAME, JOKES, SILLY_LINES } from './jokes'

const EMOJIS = ['😂', '🤣', '😆', '💖', '✨', '🙈', '🐸', '🍕', '🦄', '😹']
const MAX_LAUGHS = 10
const pick = (arr, not) => {
  let v
  do v = arr[Math.floor(Math.random() * arr.length)]
  while (arr.length > 1 && v === not)
  return v
}

function EmojiBurst({ burst }) {
  return (
    <div className="burst">
      <AnimatePresence>
        {burst.map((b) => (
          <motion.span
            key={b.id}
            className="emoji"
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{ x: b.dx, y: [0, b.dy, b.dy + 400], scale: [0, 1.6, 1], rotate: b.rot, opacity: [1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
          >
            {b.e}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  const [started, setStarted] = useState(false)
  const [joke, setJoke] = useState(null)
  const [silly, setSilly] = useState(null)
  const [laughs, setLaughs] = useState(0)
  const [burst, setBurst] = useState([])
  const excite = useRef(0)
  const idRef = useRef(0)

  const makeHerLaugh = useCallback(() => {
    excite.current = 1
    boing()
    setTimeout(giggle, 150)
    navigator.vibrate?.([60, 40, 60])
    setJoke((j) => pick(JOKES, j))
    setSilly((s) => pick(SILLY_LINES, s))
    setLaughs((n) => n + 1)
    const pieces = Array.from({ length: 18 }, () => ({
      id: idRef.current++,
      e: pick(EMOJIS),
      dx: (Math.random() - 0.5) * window.innerWidth,
      dy: -150 - Math.random() * 300,
      rot: (Math.random() - 0.5) * 720,
    }))
    setBurst((b) => [...b, ...pieces])
    setTimeout(() => setBurst((b) => b.filter((p) => !pieces.includes(p))), 2000)
  }, [])

  const { tilt, enabled, enable } = useMotionSensors(makeHerLaugh)
  const hellMode = laughs >= MAX_LAUGHS

  const start = async () => {
    await enable() // must happen inside a tap for iPhone
    setStarted(true)
    makeHerLaugh()
  }

  return (
    <div className={`app ${hellMode ? 'hell' : ''}`}>
      <Canvas camera={{ position: [0, 0, 5.2], fov: 45 }} onPointerDown={started ? makeHerLaugh : undefined}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} />
        <Blob tilt={tilt} excite={excite} />
        <ContactShadows position={[0, -1.4, 0]} opacity={0.4} blur={2.5} scale={6} />
        <pointLight position={[-3, 1, 3]} intensity={8} color="#ffd1e8" />
      </Canvas>

      <EmojiBurst burst={burst} />

      <AnimatePresence>
        {!started && (
          <motion.div
            className="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.3 }}
          >
            <motion.h1
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', bounce: 0.6, delay: 0.2 }}
            >
              Hey {HER_NAME} 💕
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              Need a big laugh right now?
            </motion.p>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.9 }}
              animate={{ rotate: [0, -4, 4, -4, 0] }}
              transition={{ rotate: { repeat: Infinity, duration: 1.6, repeatDelay: 1 } }}
              onClick={start}
            >
              YES, make me laugh 😂
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {started && (
        <>
          <div className="top">
            <AnimatePresence mode="wait">
              <motion.div
                key={silly}
                className="silly"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 20 }}
                transition={{ type: 'spring', bounce: 0.7 }}
              >
                {silly}
              </motion.div>
            </AnimatePresence>
            <div className="meter">
              <span>Laugh-o-meter</span>
              <div className="bar">
                <motion.div
                  className="fill"
                  animate={{ width: `${Math.min(100, (laughs / MAX_LAUGHS) * 100)}%` }}
                  transition={{ type: 'spring', bounce: 0.5 }}
                />
              </div>
            </div>
            <AnimatePresence>
              {hellMode && (
                <motion.div
                  className="hellbanner"
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.4, 1], rotate: [0, -3, 3, 0] }}
                  transition={{ rotate: { repeat: Infinity, duration: 0.4 } }}
                >
                  🔥 LAUGHING LIKE HELL MODE 🔥
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bottom">
            <AnimatePresence mode="wait">
              {joke && (
                <motion.div
                  key={joke}
                  className="card"
                  initial={{ y: 80, opacity: 0, rotateX: 60 }}
                  animate={{ y: 0, opacity: 1, rotateX: 0 }}
                  exit={{ y: -40, opacity: 0 }}
                  transition={{ type: 'spring', bounce: 0.45 }}
                >
                  {joke}
                </motion.div>
              )}
            </AnimatePresence>
            <p className="hint">
              {enabled ? '📱 Shake your phone or tilt it! (or tap the blob)' : '👆 Tap the blob — move your mouse to make it look around'}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
