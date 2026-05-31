"use client"

import { useRef, useState, useEffect } from "react"
import { Paintbrush, Undo2, Trash2, Check } from "lucide-react"

interface DrawingCanvasProps {
  onSave: (url: string) => void
  onClose: () => void
}

const COLORS = ["#000000", "#ffffff", "#f91880", "#00ba7c", "#1d9bf0", "#ffad1f", "#794bc4", "#ff6b6b"]
const SIZES = [3, 6, 10, 16]

export default function DrawingCanvas({ onSave, onClose }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [color, setColor] = useState("#000000")
  const [size, setSize] = useState(6)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, 500, 500)
  }, [])

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    if ("touches" in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      }
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    const ctx = canvasRef.current?.getContext("2d")
    if (!ctx) return
    const pos = getPos(e)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    setIsDrawing(true)
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    if (!isDrawing) return
    const ctx = canvasRef.current?.getContext("2d")
    if (!ctx) return
    const pos = getPos(e)
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const endDraw = () => {
    const ctx = canvasRef.current?.getContext("2d")
    if (!ctx) return
    ctx.closePath()
    setIsDrawing(false)
  }

  const clear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, 500, 500)
  }

  const save = async () => {
    setUploading(true)
    try {
      const blob = await new Promise<Blob>((resolve) =>
        canvasRef.current!.toBlob((b) => resolve(b!), "image/png")
      )
      const form = new FormData()
      form.append("media", blob, `drawing-${Date.now()}.png`)
      const res = await fetch("/api/posts/upload-media", { method: "POST", body: form })
      const data = await res.json()
      if (data.url) onSave(data.url)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#222224] rounded-2xl p-5 shadow-xl max-w-lg w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold mb-3 dark:text-white">Рисование</h3>

        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="w-full aspect-square rounded-xl border border-black/10 dark:border-white/10 touch-none cursor-crosshair"
          style={{ height: "auto" }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full border-2 ${
                  color === c ? "border-blue-500" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            {SIZES.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  size === s ? "bg-black/10 dark:bg-white/10" : ""
                }`}
              >
                <div className="rounded-full bg-black dark:bg-white" style={{ width: s, height: s }} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={clear}
              className="flex items-center gap-1 px-4 py-2 rounded-full text-sm border border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5"
            >
              <Trash2 size={16} />
              Очистить
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-4 py-2 rounded-full text-sm border border-black/10 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5"
            >
              Отмена
            </button>
          </div>
          <button
            onClick={save}
            disabled={uploading}
            className="flex items-center gap-1 px-5 py-2 rounded-full text-sm bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50"
          >
            <Check size={16} />
            {uploading ? "Сохранение..." : "Готово"}
          </button>
        </div>
      </div>
    </div>
  )
}
