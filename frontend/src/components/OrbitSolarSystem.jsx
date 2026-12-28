
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, Stars } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import * as THREE from 'three'

const planets = [
  {
    solarName: 'Mercury',
    toolName: 'ChatGPT',
    mark: 'GPT',
    information: [
      "ChatGPT is OpenAI's conversational AI assistant.",
      'Ask questions in everyday words and follow up.',
      'Ask it to explain a school topic in simple words.',
      'Use it to draft, rewrite, or brainstorm text.',
      'Share notes and ask for a short summary.',
      'Ask for help understanding or writing code.',
      'Ask it to make images when this feature is available.',
      'Example: turn your class notes into practice questions.',
      'Example: paste an error message and ask what it means.',
      'Start a chat by describing your goal and the answer you need.',
    ],
    radius: 1.55,
    size: 0.17,
    speed: 0.34,
    phase: 0.08,
    color: '#9a948b',
    accent: '#a8cbff',
    textureType: 'cratered',
    textureColors: ['#827e78', '#aaa49b', '#605d59'],
  },
  {
    solarName: 'Venus',
    toolName: 'Claude',
    mark: 'C',
    information: [
      'Claude is an AI assistant made by Anthropic.',
      'Chat with it using normal language and follow-up questions.',
      'Ask it to explain a difficult idea in simpler words.',
      'Use it to draft or improve essays and messages.',
      'Share a document and ask for its main points.',
      'Ask it to read code and explain what it does.',
      'It can help organize a task into clear steps.',
      'Example: turn lecture notes into a study guide.',
      'Example: ask it to make an essay paragraph clearer.',
      "Start at Claude's website and describe what you want help with.",
    ],
    radius: 2.3,
    size: 0.27,
    speed: 0.25,
    phase: 2.15,
    color: '#d9ad72',
    accent: '#ffc88c',
    textureType: 'clouds',
    textureColors: ['#c58b51', '#f1d2a0', '#a96d3d'],
  },
  {
    solarName: 'Earth',
    toolName: 'Gemini',
    mark: 'G',
    information: [
      "Gemini is Google's AI assistant.",
      'Ask a question and continue with follow-up prompts.',
      'Ask it to explain a science idea for a beginner.',
      'Use it to draft, edit, or summarize writing.',
      'It can work with different content types when supported.',
      'Ask it to create an image when that feature is available.',
      'Some Gemini experiences can work with Google apps.',
      'Example: share notes and ask for a revision quiz.',
      'Example: plan a short presentation about recycling.',
      'Open Gemini, enter a prompt, and say what format you want.',
    ],
    radius: 3.05,
    size: 0.3,
    speed: 0.2,
    phase: 4.25,
    color: '#397caf',
    accent: '#83c8ff',
    textureType: 'earth',
    textureColors: ['#176da8', '#318b5c', '#8eaa69'],
  },
  {
    solarName: 'Mars',
    toolName: 'Sarvam AI',
    mark: 'S',
    information: [
      'Sarvam AI builds AI products with a focus on Indian languages.',
      'Its language models can answer prompts in supported languages.',
      'Its translation tools can translate supported Indian languages.',
      'Speech-to-text can turn supported speech into written words.',
      'Text-to-speech can read supported text aloud.',
      'Some tools can help build voice-based assistants.',
      'It also offers tools for working with documents.',
      'Example: translate a school notice into a supported language.',
      'Example: transcribe a class recording with a speech tool.',
      "Visit Sarvam's official site and follow a beginner guide or demo.",
    ],
    radius: 3.85,
    size: 0.21,
    speed: 0.16,
    phase: 5.15,
    color: '#bd6848',
    accent: '#ff9d78',
    textureType: 'cratered',
    textureColors: ['#a84e35', '#d27a57', '#743d32'],
  },
  {
    solarName: 'Jupiter',
    toolName: 'GitHub Copilot',
    mark: 'GH',
    information: [
      'GitHub Copilot is an AI assistant for software development.',
      'It can suggest code as you type in a supported editor.',
      'Ask Copilot Chat to explain code in your project.',
      'Share an error and ask for help understanding it.',
      'Ask it to draft a test for a function.',
      'It can use editor or repository context when available.',
      'Review suggestions and test code before relying on them.',
      'Example: ask for a helper that sorts a list of names.',
      'Example: select a function and ask what each part does.',
      'Sign in to GitHub, enable Copilot in an editor, and open chat.',
    ],
    radius: 4.95,
    size: 0.72,
    speed: 0.12,
    phase: 1.05,
    color: '#d3a578',
    accent: '#d8b6ff',
    textureType: 'bands',
    textureColors: ['#bd8658', '#f0d1a0', '#9d6248'],
  },
  {
    solarName: 'Saturn',
    toolName: 'Perplexity',
    mark: 'P',
    information: [
      'Perplexity is an AI-powered search and answer tool.',
      'Ask a question in your own words to begin.',
      'It searches for information and summarizes an answer.',
      'Answers can include links to the sources it used.',
      'Open those links to check details for yourself.',
      'Use follow-up questions to explore a topic further.',
      'It can help you find starting points for research.',
      'Example: compare two renewable energy sources.',
      'Example: ask about a recent event and check its sources.',
      "Start on Perplexity's website with one clear research question.",
    ],
    radius: 6.1,
    size: 0.6,
    speed: 0.09,
    phase: 3.22,
    color: '#d3c18e',
    accent: '#ffe09a',
    textureType: 'bands',
    textureColors: ['#d1bd8c', '#f0e0b4', '#a99468'],
    ring: true,
  },
  {
    solarName: 'Uranus',
    toolName: 'DeepSeek',
    mark: 'D',
    information: [
      'DeepSeek is an AI company that offers chat models.',
      'Ask a question and clarify it with follow-up prompts.',
      'Some DeepSeek models are designed for reasoning tasks.',
      'Ask it to break a math problem into steps.',
      'Use it to draft or explain a code example.',
      'Ask for a simpler version if an answer is unclear.',
      'Check important answers with trusted sources or a teacher.',
      'Example: ask it to explain a Python loop line by line.',
      'Example: compare two ways to solve an algebra problem.',
      'Open DeepSeek chat and describe the task in a clear prompt.',
    ],
    radius: 7.25,
    size: 0.43,
    speed: 0.07,
    phase: 0.58,
    color: '#73b8bd',
    accent: '#7ee6db',
    textureType: 'bands',
    textureColors: ['#60a8b0', '#a2d7d5', '#448c9a'],
  },
  {
    solarName: 'Neptune',
    toolName: 'Meta AI',
    mark: 'M',
    information: [
      'Meta AI is an AI assistant from Meta.',
      'Ask questions and continue the chat with follow-ups.',
      'Use it to draft or edit a short piece of writing.',
      'Ask it to brainstorm ideas for a post or project.',
      'It can create images from text prompts where available.',
      'Some available tools can edit images you provide.',
      'Ask for suggestions when planning an activity or outing.',
      'Example: request an image for a birthday card.',
      'Example: ask it to make a message warmer and shorter.',
      'Open Meta AI on its website or app and type a prompt.',
    ],
    radius: 8.3,
    size: 0.42,
    speed: 0.055,
    phase: 4.85,
    color: '#315da5',
    accent: '#90aaff',
    textureType: 'bands',
    textureColors: ['#24488d', '#527ac5', '#19366c'],
  },
]

function createPlanetTexture(planet) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256

  const context = canvas.getContext('2d')
  if (!context) return null

  let seed = planet.solarName.length * 7919

  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  const [base, light, dark] = planet.textureColors

  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  if (planet.textureType === 'earth') {
    const continents = [
      [[0.08, 0.23], [0.17, 0.17], [0.25, 0.25], [0.24, 0.36], [0.3, 0.43], [0.25, 0.56], [0.19, 0.6], [0.15, 0.46], [0.1, 0.4]],
      [[0.32, 0.54], [0.39, 0.48], [0.44, 0.54], [0.42, 0.65], [0.39, 0.78], [0.35, 0.72]],
      [[0.52, 0.22], [0.61, 0.16], [0.7, 0.2], [0.75, 0.3], [0.69, 0.38], [0.73, 0.49], [0.66, 0.57], [0.6, 0.47], [0.55, 0.4]],
      [[0.76, 0.64], [0.84, 0.59], [0.91, 0.67], [0.86, 0.75], [0.79, 0.73]],
    ]

    context.fillStyle = light

    for (const points of continents) {
      context.beginPath()

      points.forEach(([x, y], index) => {
        const px = x * canvas.width
        const py = y * canvas.height

        if (index === 0) context.moveTo(px, py)
        else context.lineTo(px, py)
      })

      context.closePath()
      context.fill()
    }

    context.strokeStyle = 'rgba(238, 249, 255, 0.55)'
    context.lineWidth = 3

    for (let index = 0; index < 20; index += 1) {
      const y = random() * canvas.height

      context.beginPath()
      context.ellipse(
        random() * canvas.width,
        y,
        18 + random() * 48,
        2 + random() * 5,
        0,
        0,
        Math.PI * 2,
      )
      context.stroke()
    }
  } else {
    const bandCount = planet.textureType === 'cratered' ? 18 : 34

    for (let band = 0; band < bandCount; band += 1) {
      const y = (band / bandCount) * canvas.height
      const bandHeight = canvas.height / bandCount

      context.fillStyle = band % 2 === 0 ? light : dark
      context.globalAlpha =
        planet.textureType === 'cratered' ? 0.12 : 0.5 + random() * 0.2

      context.beginPath()
      context.moveTo(0, y)

      for (let x = 0; x <= canvas.width; x += 32) {
        context.lineTo(
          x,
          y + Math.sin(x * 0.025 + band) *
            (planet.textureType === 'cratered' ? 2 : 5),
        )
      }

      for (let x = canvas.width; x >= 0; x -= 32) {
        context.lineTo(
          x,
          y + bandHeight + Math.sin(x * 0.025 + band + 1) * 4,
        )
      }

      context.closePath()
      context.fill()
    }

    context.globalAlpha = 1

    if (planet.textureType === 'cratered') {
      for (let crater = 0; crater < 48; crater += 1) {
        const x = random() * canvas.width
        const y = random() * canvas.height
        const radius = 2 + random() * 9

        context.fillStyle = 'rgba(35, 29, 27, 0.28)'
        context.beginPath()
        context.ellipse(
          x,
          y,
          radius * 1.35,
          radius,
          0,
          0,
          Math.PI * 2,
        )
        context.fill()

        context.strokeStyle = 'rgba(238, 221, 195, 0.24)'
        context.lineWidth = 1.5
        context.beginPath()
        context.ellipse(
          x - 1,
          y - 1,
          radius * 1.25,
          radius * 0.9,
          0,
          Math.PI,
          Math.PI * 2,
        )
        context.stroke()
      }
    }
  }

  if (
    planet.solarName === 'Jupiter' ||
    planet.solarName === 'Neptune'
  ) {
    const x = planet.solarName === 'Jupiter' ? 0.72 : 0.68
    const y = planet.solarName === 'Jupiter' ? 0.58 : 0.48

    context.fillStyle =
      planet.solarName === 'Jupiter' ? '#bc5d43' : '#8db7ee'

    context.beginPath()
    context.ellipse(
      x * canvas.width,
      y * canvas.height,
      28,
      11,
      -0.1,
      0,
      Math.PI * 2,
    )
    context.fill()

    context.strokeStyle = 'rgba(255, 235, 205, 0.42)'
    context.lineWidth = 2
    context.stroke()
  }

  context.globalAlpha = 1

  for (let speck = 0; speck < 420; speck += 1) {
    context.fillStyle =
      random() > 0.5
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(12, 12, 24, 0.1)'

    context.fillRect(
      random() * canvas.width,
      random() * canvas.height,
      1 + random() * 2,
      1 + random() * 2,
    )
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  return texture
}

function CameraRig() {
  const { camera, pointer } = useThree()

  useFrame((state) => {
    const width = state.size.width
    const mobile = width < 520
    const tablet = width >= 520 && width < 860

    const targetX = pointer.x * (mobile ? 0.08 : 0.2)

    const targetY =
      (mobile ? 3.8 : tablet ? 4.8 : 5.5) +
      pointer.y * (mobile ? 0.04 : 0.1)

    const targetZ = mobile ? 17.5 : tablet ? 20 : 22

    camera.position.set(
      THREE.MathUtils.lerp(camera.position.x, targetX, 0.035),
      THREE.MathUtils.lerp(camera.position.y, targetY, 0.035),
      THREE.MathUtils.lerp(camera.position.z, targetZ, 0.035),
    )

    camera.lookAt(0, 0, 0)
  })

  return null
}

function OrbitPath({ radius }) {
  const points = useMemo(() => {
    const result = []

    for (let index = 0; index <= 160; index += 1) {
      const angle = (index / 160) * Math.PI * 2

      result.push([
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius * 0.82,
      ])
    }

    return result
  }, [radius])

  return (
    <Line
      points={points}
      color="#aa9ce5"
      lineWidth={0.7}
      transparent
      opacity={0.24}
      depthWrite={false}
    />
  )
}

function Sun({ onActivate }) {
  const ref = useRef()

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.07
    }
  })

  return (
    <group
      onClick={(event) => {
        event.stopPropagation()
        onActivate?.()
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
    >
      <pointLight
        color="#ffd49a"
        intensity={48}
        distance={30}
        decay={1.8}
      />

      <mesh ref={ref} castShadow>
        <sphereGeometry args={[0.9, 48, 48]} />
        <meshStandardMaterial
          color="#ffb85a"
          emissive="#ff7a32"
          emissiveIntensity={2.5}
          roughness={0.32}
        />
      </mesh>

      <mesh scale={1.2}>
        <sphereGeometry args={[0.9, 32, 32]} />
        <meshBasicMaterial
          color="#ffca73"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh scale={1.55}>
        <sphereGeometry args={[0.9, 32, 32]} />
        <meshBasicMaterial
          color="#b56cff"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function Planet({ planet, groupRef, onSelect }) {
  const scaleTarget = useRef(new THREE.Vector3())
  const [hovered, setHovered] = useState(false)
  const { size: viewportSize } = useThree()

  const mobile = viewportSize.width < 520
  const planetSize = planet.size * (mobile ? 1.25 : 1)

  const surface = useMemo(
    () => createPlanetTexture(planet),
    [planet],
  )

  useEffect(() => {
    return () => surface?.dispose()
  }, [surface])

  useFrame((state, delta) => {
    if (!groupRef.current) return

    const angle =
      state.clock.elapsedTime * planet.speed + planet.phase

    groupRef.current.position.set(
      Math.cos(angle) * planet.radius,
      Math.sin(angle * 0.58) * 0.035,
      Math.sin(angle) * planet.radius * 0.82,
    )

    groupRef.current.rotation.y +=
      delta * (hovered ? 0.62 : 0.12)

    groupRef.current.scale.lerp(
      scaleTarget.current.setScalar(hovered ? 1.16 : 1),
      0.12,
    )
  })

  return (
    <group
      ref={groupRef}
      onPointerEnter={(event) => {
        event.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerLeave={() => {
        setHovered(false)
        document.body.style.cursor = 'default'
      }}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(planet)
      }}
    >
      <mesh castShadow receiveShadow rotation={[planet.phase * 0.12, 0, 0]}>
        <sphereGeometry args={[planetSize, 48, 32]} />
        <meshStandardMaterial
          map={surface || undefined}
          color={surface ? '#ffffff' : planet.color}
          roughness={planet.solarName === 'Earth' ? 0.7 : 0.88}
          metalness={0.015}
        />
      </mesh>

      {planet.solarName === 'Earth' && (
        <mesh scale={1.055}>
          <sphereGeometry args={[planetSize, 40, 32]} />
          <meshBasicMaterial
            color="#75caff"
            transparent
            opacity={0.12}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {planet.ring && (
        <>
          <mesh
            castShadow
            receiveShadow
            rotation={[Math.PI / 2 - 0.28, 0.12, 0.08]}
          >
            <ringGeometry
              args={[planetSize * 1.2, planetSize * 1.48, 96]}
            />
            <meshStandardMaterial
              color="#a99168"
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              roughness={0.8}
              depthWrite={false}
            />
          </mesh>

          <mesh
            castShadow
            receiveShadow
            rotation={[Math.PI / 2 - 0.28, 0.12, 0.08]}
          >
            <ringGeometry
              args={[planetSize * 1.55, planetSize * 2.25, 96]}
            />
            <meshStandardMaterial
              color="#dfc99b"
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
        </>
      )}
    </group>
  )
}

function PlanetLabelPositions({ planetRefs, systemRef, labelRefs }) {
  const previousCenters = useRef([])

  const measurements = useMemo(
    () =>
      planets.map(() => ({
        world: new THREE.Vector3(),
        projected: new THREE.Vector3(),
      })),
    [],
  )

  const sunWorld = useMemo(() => new THREE.Vector3(), [])
  const sunProjected = useMemo(() => new THREE.Vector3(), [])
  const sunLabelWorld = useMemo(() => new THREE.Vector3(0, 1.42, 0), [])
  const sunLabelProjected = useMemo(() => new THREE.Vector3(), [])
  const scale = useMemo(() => new THREE.Vector3(), [])

  const { camera, gl, size } = useThree()

  useFrame(() => {
    const labelLayer = labelRefs.current[0]?.parentElement
    const sceneElement = labelLayer?.parentElement?.parentElement
    const layerRect = labelLayer?.getBoundingClientRect()
    const canvasRect = gl.domElement.getBoundingClientRect()

    if (
      !sceneElement ||
      !layerRect ||
      canvasRect.width === 0 ||
      canvasRect.height === 0
    ) {
      return
    }

    const project = (point) => ({
      x:
        canvasRect.left -
        layerRect.left +
        (point.x * 0.5 + 0.5) * canvasRect.width,
      y:
        canvasRect.top -
        layerRect.top +
        (-point.y * 0.5 + 0.5) * canvasRect.height,
    })

    const scaleFactor =
      canvasRect.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))

    const bodies = []

    if (systemRef.current) {
      systemRef.current.getWorldPosition(sunWorld)
      systemRef.current.getWorldScale(scale)

      sunProjected.copy(sunWorld).project(camera)

      bodies.push({
        ...project(sunProjected),
        radius:
          (0.9 * scale.x * scaleFactor) /
          camera.position.distanceTo(sunWorld),
      })

      systemRef.current.localToWorld(
        sunLabelWorld.set(0, 1.42, 0),
      )

      sunLabelProjected.copy(sunLabelWorld).project(camera)
    }

    const planetBodies = planets.map((planet, index) => {
      const ref = planetRefs[index].current

      if (!ref) return null

      const measurement = measurements[index]

      ref.getWorldPosition(measurement.world)
      ref.getWorldScale(scale)

      measurement.projected.copy(measurement.world).project(camera)

      const center = project(measurement.projected)
      const distance = camera.position.distanceTo(measurement.world)

      const body = {
        ...center,
        radius:
          (planet.size *
            (size.width < 520 ? 1.25 : 1) *
            scale.x *
            scaleFactor) /
          distance,
      }

      bodies.push(body)

      return body
    })

    const placed = []
    const sunLabel = labelRefs.current[0]

    if (sunLabel) {
      const width = sunLabel.offsetWidth
      const height = sunLabel.offsetHeight
      const center = project(sunLabelProjected)

      const left = THREE.MathUtils.clamp(
        center.x - width / 2,
        4,
        layerRect.width - width - 4,
      )

      const top = THREE.MathUtils.clamp(
        center.y - height / 2,
        4,
        layerRect.height - height - 4,
      )

      sunLabel.style.transform =
        `translate3d(${left}px, ${top}px, 0)`

      sunLabel.style.visibility = 'visible'

      placed.push({
        left,
        top,
        right: left + width,
        bottom: top + height,
      })
    }

    const overlayObstacles = [
      '.solar-info-card',
      '.solar-disclaimer',
    ]
      .map((selector) =>
        sceneElement.querySelector(selector)?.getBoundingClientRect(),
      )
      .filter(Boolean)
      .map((rect) => ({
        left: rect.left - layerRect.left,
        top: rect.top - layerRect.top,
        right: rect.right - layerRect.left,
        bottom: rect.bottom - layerRect.top,
      }))

    const circleOverlap = (rect, circle) => {
      const nearestX = THREE.MathUtils.clamp(
        circle.x,
        rect.left,
        rect.right,
      )

      const nearestY = THREE.MathUtils.clamp(
        circle.y,
        rect.top,
        rect.bottom,
      )

      return (
        Math.hypot(
          circle.x - nearestX,
          circle.y - nearestY,
        ) <
        circle.radius + 5
      )
    }

    const labelOrder = planets
      .map((planet, index) => index)
      .sort(
        (a, b) => planets[b].radius - planets[a].radius,
      )

    for (const index of labelOrder) {
      const label = labelRefs.current[index + 1]
      const body = planetBodies[index]

      if (!label || !body) continue

      const width = label.offsetWidth
      const height = label.offsetHeight
      const halfDiagonal = Math.hypot(width, height) / 2 + 8

      let best = null

      for (const extraDistance of [0, 14, 28, 42]) {
        for (let candidate = 0; candidate < 48; candidate += 1) {
          const angle =
            ((candidate + index * 7) / 48) * Math.PI * 2

          const distance =
            body.radius + halfDiagonal + extraDistance

          const centerX =
            body.x + Math.cos(angle) * distance

          const centerY =
            body.y + Math.sin(angle) * distance

          const left = THREE.MathUtils.clamp(
            centerX - width / 2,
            4,
            layerRect.width - width - 4,
          )

          const top = THREE.MathUtils.clamp(
            centerY - height / 2,
            4,
            layerRect.height - height - 4,
          )

          const rect = {
            left,
            top,
            right: left + width,
            bottom: top + height,
          }

          let score =
            Math.hypot(
              left + width / 2 - centerX,
              top + height / 2 - centerY,
            ) * 12

          for (const occupied of [...placed, ...overlayObstacles]) {
            const overlapWidth = Math.max(
              0,
              Math.min(rect.right, occupied.right) -
                Math.max(rect.left, occupied.left),
            )

            const overlapHeight = Math.max(
              0,
              Math.min(rect.bottom, occupied.bottom) -
                Math.max(rect.top, occupied.top),
            )

            if (overlapWidth && overlapHeight) {
              score += 10000 + overlapWidth * overlapHeight
            }
          }

          for (const obstacle of bodies) {
            if (circleOverlap(rect, obstacle)) {
              score += 10000
            }
          }

          const previous = previousCenters.current[index]

          if (previous) {
            score +=
              Math.hypot(
                left + width / 2 - previous.x,
                top + height / 2 - previous.y,
              ) * 0.18
          }

          if (!best || score < best.score) {
            best = { left, top, score }
          }

          if (score < 1) break
        }

        if (best?.score < 1) break
      }

      if (best?.score >= 10000) {
        for (let row = 0; row < 9; row += 1) {
          const centerY =
            4 +
            height / 2 +
            (row * (layerRect.height - height - 8)) / 8

          const centerXs = [
            4 + width / 2,
            layerRect.width - width / 2 - 4,
          ]

          for (const centerX of centerXs) {
            const left = centerX - width / 2
            const top = centerY - height / 2

            const rect = {
              left,
              top,
              right: left + width,
              bottom: top + height,
            }

            let score =
              Math.hypot(
                body.x - centerX,
                body.y - centerY,
              ) * 0.12

            for (const occupied of [...placed, ...overlayObstacles]) {
              const overlapWidth = Math.max(
                0,
                Math.min(rect.right, occupied.right) -
                  Math.max(rect.left, occupied.left),
              )

              const overlapHeight = Math.max(
                0,
                Math.min(rect.bottom, occupied.bottom) -
                  Math.max(rect.top, occupied.top),
              )

              if (overlapWidth && overlapHeight) {
                score += 10000 + overlapWidth * overlapHeight
              }
            }

            for (const obstacle of bodies) {
              if (circleOverlap(rect, obstacle)) {
                score += 10000
              }
            }

            const previous = previousCenters.current[index]

            if (previous) {
              score +=
                Math.hypot(
                  centerX - previous.x,
                  centerY - previous.y,
                ) * 0.18
            }

            if (score < best.score) {
              best = { left, top, score }
            }
          }
        }
      }

      if (best) {
        const centerX = best.left + width / 2
        const centerY = best.top + height / 2

        label.style.transform =
          `translate3d(${best.left}px, ${best.top}px, 0)`

        label.style.visibility = 'visible'

        previousCenters.current[index] = {
          x: centerX,
          y: centerY,
        }

        placed.push({
          left: best.left,
          top: best.top,
          right: best.left + width,
          bottom: best.top + height,
        })
      }
    }
  })

  return null
}

function NebulaCloud({ position, color, scale }) {
  return (
    <mesh position={position} scale={scale}>
      <sphereGeometry args={[1, 20, 20]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.055}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function SolarSystem({ onSelect, onActivateAi, labelRefs }) {
  const system = useRef()

  const planetRefs = useMemo(
    () => planets.map(() => ({ current: null })),
    [],
  )

  const { size } = useThree()

  useFrame((state) => {
    if (!system.current) return

    const targetScale =
      size.width < 520
        ? 0.52
        : size.width < 860
          ? 0.70
          : 0.86

    system.current.scale.setScalar(
      THREE.MathUtils.lerp(
        system.current.scale.x,
        targetScale,
        0.055,
      ),
    )

    system.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.08) * 0.018

    system.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.35) * 0.035
  })

  return (
    <>
      <CameraRig />

      <ambientLight intensity={0.3} color="#9bb3ff" />

      <directionalLight
        position={[6, 8, 5]}
        intensity={1.05}
        color="#e9edff"
        castShadow
        shadow-mapSize-width={768}
        shadow-mapSize-height={768}
      />

      <group ref={system}>
        <Sun onActivate={onActivateAi} />

        {planets.map((planet) => (
          <OrbitPath
            key={`orbit-${planet.solarName}`}
            radius={planet.radius}
          />
        ))}

        {planets.map((planet, index) => (
          <Planet
            key={planet.solarName}
            planet={planet}
            groupRef={planetRefs[index]}
            onSelect={onSelect}
          />
        ))}
      </group>

      <PlanetLabelPositions
        planetRefs={planetRefs}
        systemRef={system}
        labelRefs={labelRefs}
      />

      <Stars
        radius={42}
        depth={18}
        count={900}
        factor={2.4}
        saturation={0.5}
        fade
        speed={0.18}
      />

      <NebulaCloud
        position={[-4.8, 2.1, -5]}
        color="#7454d8"
        scale={[2.5, 1.1, 0.5]}
      />

      <NebulaCloud
        position={[4.5, -1.5, -6]}
        color="#40a9da"
        scale={[2.2, 0.8, 0.45]}
      />

      <NebulaCloud
        position={[0, 3.4, -7]}
        color="#e46aa8"
        scale={[1.7, 0.7, 0.4]}
      />
    </>
  )
}

export default function OrbitSolarSystem({
  onActivateAi,
  lifted = false,
  aiActive = false,
}) {
  const [selected, setSelected] = useState(null)
  const labelRefs = useRef([])
  const reduceMotion = useReducedMotion()

  const activateAi = () => {
    setSelected(null)
    onActivateAi?.()
  }

  useEffect(() => {
    if (!selected) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelected(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selected])

  return (
    <motion.div
      className="orbit-visual"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, scale: 0.96, y: 16 }
      }
      animate={{
        opacity: 1,
        scale: 1,
        y: lifted && !reduceMotion ? -22 : 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.75,
        delay: lifted || reduceMotion ? 0 : 0.2,
        ease: [0.16, 1, 0.3, 1],
      }}
      aria-label="Interactive 3D solar system with the Sun and eight planets"
    >
      <div className="orbit-scene">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={[1, 1.4]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          camera={{
            position: [0, 5.5, 22],
            fov: 48,
            near: 0.1,
            far: 100,
          }}
          onPointerMissed={() => setSelected(null)}
        >
          <SolarSystem
            onSelect={setSelected}
            onActivateAi={activateAi}
            labelRefs={labelRefs}
          />
        </Canvas>

        <div
          className="solar-label-layer"
          role="group"
          aria-label="Solar system AI tool labels"
        >
          <button
            ref={(element) => {
              labelRefs.current[0] = element
            }}
            type="button"
            className="solar-sun-label"
            style={{ visibility: 'hidden' }}
            aria-label="Open the AI evolution timeline"
            aria-pressed={aiActive}
            onClick={activateAi}
          >
            AI
          </button>

          {planets.map((planet, index) => (
            <button
              key={planet.solarName}
              ref={(element) => {
                labelRefs.current[index + 1] = element
              }}
              type="button"
              className="solar-planet-label"
              style={{
                '--planet-accent': planet.accent,
                visibility: 'hidden',
              }}
              aria-label={`Explore ${planet.toolName}`}
              aria-pressed={
                selected?.toolName === planet.toolName
              }
              onClick={() => setSelected(planet)}
            >
              <i aria-hidden="true" />
              {planet.toolName}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.section
            key={selected.toolName}
            className="solar-info-card"
            role="dialog"
            aria-modal="false"
            aria-labelledby="solar-info-title"
            aria-live="polite"
            initial={{
              opacity: 0,
              y: 14,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.98,
            }}
            transition={{
              duration: 0.2,
              ease: 'easeOut',
            }}
          >
            <header className="solar-info-header">
              <span
                className="solar-info-mark"
                style={{
                  '--tool-accent': selected.accent,
                }}
                aria-hidden="true"
              >
                {selected.mark}
              </span>

              <div>
                <span className="solar-info-kicker">
                  AI planet guide
                </span>

                <h2 id="solar-info-title">
                  {selected.toolName}
                </h2>
              </div>

              <button
                className="solar-info-close"
                type="button"
                onClick={() => setSelected(null)}
                aria-label={`Close ${selected.toolName} information`}
              >
                <X size={18} />
              </button>
            </header>

            <ol className="solar-info-list">
              {selected.information.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ol>
          </motion.section>
        )}
      </AnimatePresence>

      <p className="solar-disclaimer">
        AI tool names are text labels, not logos or endorsements.
        Select AI for a short evolution timeline.
      </p>
    </motion.div>
  )
}
