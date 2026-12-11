import JSZip from 'jszip'
import * as THREE from 'three'
import type { CadPart, ProjectData } from '../shared/workshopTypes'

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function buildGeometryForPart(part: CadPart): THREE.BufferGeometry {
  const [w, h, d] = part.dims
  let geo: THREE.BufferGeometry
  if (part.kind === 'cylinder') {
    geo = new THREE.CylinderGeometry(w / 2, w / 2, h, 24)
  } else if (part.kind === 'wheel') {
    geo = new THREE.CylinderGeometry(w / 2, w / 2, d, 24)
    geo.rotateX(Math.PI / 2)
  } else if (part.kind === 'prism') {
    geo = new THREE.ConeGeometry(w / 2, h, 4)
  } else {
    geo = new THREE.BoxGeometry(w, h, d)
  }
  const mat = new THREE.Matrix4()
  const euler = new THREE.Euler(part.rot[0], part.rot[1], part.rot[2])
  const quat = new THREE.Quaternion().setFromEuler(euler)
  mat.compose(
    new THREE.Vector3(part.pos[0], part.pos[1], part.pos[2]),
    quat,
    new THREE.Vector3(1, 1, 1)
  )
  geo.applyMatrix4(mat)
  return geo.toNonIndexed()
}

export function generateStlString(parts: CadPart[]): string {
  const lines = ['solid constructa_robot']
  const vA = new THREE.Vector3()
  const vB = new THREE.Vector3()
  const vC = new THREE.Vector3()
  const cb = new THREE.Vector3()
  const ab = new THREE.Vector3()

  for (const part of parts) {
    const geo = buildGeometryForPart(part)
    const posAttr = geo.getAttribute('position')
    for (let i = 0; i < posAttr.count; i += 3) {
      vA.fromBufferAttribute(posAttr, i)
      vB.fromBufferAttribute(posAttr, i + 1)
      vC.fromBufferAttribute(posAttr, i + 2)
      cb.subVectors(vC, vB)
      ab.subVectors(vA, vB)
      cb.cross(ab).normalize()
      lines.push(`  facet normal ${cb.x.toFixed(5)} ${cb.y.toFixed(5)} ${cb.z.toFixed(5)}`)
      lines.push('    outer loop')
      lines.push(`      vertex ${(vA.x * 50).toFixed(4)} ${(vA.y * 50).toFixed(4)} ${(vA.z * 50).toFixed(4)}`)
      lines.push(`      vertex ${(vB.x * 50).toFixed(4)} ${(vB.y * 50).toFixed(4)} ${(vB.z * 50).toFixed(4)}`)
      lines.push(`      vertex ${(vC.x * 50).toFixed(4)} ${(vC.y * 50).toFixed(4)} ${(vC.z * 50).toFixed(4)}`)
      lines.push('    endloop')
      lines.push('  endfacet')
    }
    geo.dispose()
  }

  lines.push('endsolid constructa_robot')
  return lines.join('\n')
}

export function exportProjectJson(name: string, data: ProjectData) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'robot'
  const blob = new Blob([JSON.stringify({ projectName: name, ...data }, null, 2)], {
    type: 'application/json',
  })
  triggerDownload(blob, `${slug}.constructa.json`)
}

export function exportArduinoIno(name: string, codeCpp: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'robot'
  const blob = new Blob([codeCpp], { type: 'text/plain;charset=utf-8' })
  triggerDownload(blob, `${slug}.ino`)
}

export function exportModelStl(name: string, parts: CadPart[]) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'robot'
  const stl = generateStlString(parts)
  const blob = new Blob([stl], { type: 'model/stl' })
  triggerDownload(blob, `${slug}.stl`)
}

export async function exportProjectZip(name: string, data: ProjectData) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'robot'
  const zip = new JSZip()
  zip.file('project.json', JSON.stringify({ projectName: name, ...data }, null, 2))
  zip.file('sketch.ino', data.codeCpp)
  zip.file('robot.stl', generateStlString(data.parts))
  zip.file(
    'README.txt',
    `Constructa Project Export: ${name}\nCAD Parts: ${data.parts.length}\nElectronics: ${data.electronics.length}\nWires: ${data.wires.length}\nEnvironment: ${data.simulation.environment}\n`
  )
  const content = await zip.generateAsync({ type: 'blob' })
  triggerDownload(content, `${slug}-bundle.zip`)
}
