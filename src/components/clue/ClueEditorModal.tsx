import { memo, useState, useEffect, useCallback } from 'react'
import {
  Modal,
  Button,
  TextField,
  Label,
  Input,
  TextArea,
  Select,
  ListBox,
  ListBoxItem,
} from '@heroui/react'
import type { Clue, ClueType } from '../../types'
import { ClueMediaPreview } from './ClueMediaPreview'

interface Props {
  open: boolean
  onClose: () => void
  clue: Clue
  groupId: string
  onSave: (updates: Partial<Omit<Clue, 'id'>>) => void
}

const CLUE_TYPE_LABELS: Record<ClueType, string> = {
  text: 'Texto',
  image: 'Imagem',
  video: 'Vídeo',
  audio: 'Áudio',
}

export const ClueEditorModal = memo(function ClueEditorModal({
  open,
  onClose,
  clue,
  onSave,
}: Props) {
  const [title, setTitle] = useState(clue.title)
  const [type, setType] = useState<ClueType>(clue.type)
  const [content, setContent] = useState(clue.content)

  useEffect(() => {
    if (open) {
      setTitle(clue.title)
      setType(clue.type)
      setContent(clue.content)
    }
  }, [open, clue])

  const handleSave = useCallback(() => {
    onSave({ title: title.trim() || 'Sem título', type, content })
    onClose()
  }, [onSave, onClose, title, type, content])

  const contentLabel = type === 'text' ? 'Conteúdo' : 'URL da mídia'

  return (
    <Modal isOpen={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <Modal.Backdrop isDismissable>
        <Modal.Container size="md">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>Editar Pista</Modal.Heading>
            </Modal.Header>

            <Modal.Body className="flex flex-col gap-4 py-4">
              <TextField value={title} onChange={setTitle} className="w-full">
                <Label>Título</Label>
                <Input placeholder="Descreva a pista..." />
              </TextField>

              <Select
                value={type}
                onChange={(v) => { setType(v as ClueType); setContent('') }}
                className="w-full"
              >
                <Label>Tipo de mídia</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {(Object.entries(CLUE_TYPE_LABELS) as [ClueType, string][]).map(([value, label]) => (
                      <ListBoxItem key={value} id={value}>{label}</ListBoxItem>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>

              {type === 'text' ? (
                <TextField value={content} onChange={setContent} className="w-full">
                  <Label>{contentLabel}</Label>
                  <TextArea placeholder="Digite o conteúdo da pista..." rows={4} className="resize-none" />
                </TextField>
              ) : (
                <TextField value={content} onChange={setContent} className="w-full">
                  <Label>{contentLabel}</Label>
                  <Input placeholder="https://..." />
                </TextField>
              )}

              {type !== 'text' && content && (
                <ClueMediaPreview type={type} content={content} />
              )}
            </Modal.Body>

            <Modal.Footer className="gap-2">
              <Button variant="ghost" slot="close">
                Cancelar
              </Button>
              <Button variant="primary" onPress={handleSave}>
                Salvar
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
})
