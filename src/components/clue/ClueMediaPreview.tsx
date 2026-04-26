import { memo } from 'react'
import type { ClueType } from '../../types'

interface Props {
  type: ClueType
  content: string
}

export const ClueMediaPreview = memo(function ClueMediaPreview({ type, content }: Props) {
  if (!content) return null

  if (type === 'image') {
    return (
      <img
        src={content}
        alt="Evidência"
        className="w-full h-32 object-cover rounded-md mt-2"
        onError={(e) => {
          ;(e.currentTarget as HTMLImageElement).style.display = 'none'
        }}
      />
    )
  }

  if (type === 'video') {
    return (
      <video
        src={content}
        controls
        className="w-full rounded-md mt-2 max-h-40"
        preload="metadata"
      />
    )
  }

  if (type === 'audio') {
    return <audio src={content} controls className="w-full mt-2" preload="metadata" />
  }

  return null
})
