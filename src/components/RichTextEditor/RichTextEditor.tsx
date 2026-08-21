import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Heading1,
  Heading2,
  Pilcrow,
  Quote,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Minus,
  Undo2,
  Redo2,
  Eraser,
} from 'lucide-react';
import './RichTextEditor.scss';

/* ==========================================================================
   Word-style rich text editor built on contentEditable — no extra deps.
   Emits HTML through onChange; feed it back via value.
   ========================================================================== */

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

interface ToolButtonProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onAction: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({ icon: Icon, label, active, onAction }) => (
  <button
    type="button"
    className={`rte__btn ${active ? 'rte__btn--active' : ''}`}
    title={label}
    aria-label={label}
    aria-pressed={active}
    onMouseDown={(event) => event.preventDefault()} // keep the text selection alive
    onClick={onAction}
  >
    <Icon />
  </button>
);

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [formats, setFormats] = useState<Record<string, boolean>>({});
  const [block, setBlock] = useState('p');

  // Initialize only once per mount/remount (when document changes)
  useEffect(() => {
    const el = editorRef.current;
    if (el) {
      el.innerHTML = value || '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshActive = useCallback(() => {
    const el = editorRef.current;
    const anchor = window.getSelection()?.anchorNode ?? null;
    if (!el || !anchor || !el.contains(anchor)) return;

    try {
      const next: Record<string, boolean> = {
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
        justifyLeft: document.queryCommandState('justifyLeft'),
        justifyCenter: document.queryCommandState('justifyCenter'),
        justifyRight: document.queryCommandState('justifyRight'),
      };
      setFormats((prev) => {
        for (const key in next) {
          if (prev[key] !== next[key]) return next;
        }
        return prev;
      });
      setBlock(String(document.queryCommandValue('formatBlock') || 'p').toLowerCase());
    } catch {
      // queryCommandState is not supported for some commands in some browsers — ignore
    }
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refreshActive);
    return () => document.removeEventListener('selectionchange', refreshActive);
  }, [refreshActive]);

  const emit = () => onChange(editorRef.current?.innerHTML ?? '');

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emit();
    refreshActive();
  };

  const applyBlock = (tag: string) => exec('formatBlock', `<${tag}>`);

  const addLink = () => {
    const selection = window.getSelection();
    if (!selection) return;

    const url = window.prompt('Enter the link URL:', 'https://');
    if (!url || url === 'https://') return;
    const safe = /^https?:\/\//i.test(url) ? url : `https://${url}`;

    if (selection.isCollapsed) {
      exec('insertHTML', `<a href="${safe}">${url}</a>`);
    } else {
      exec('createLink', safe);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  return (
    <div className="rte">
      <div className="rte__toolbar" role="toolbar" aria-label="Text formatting">
        <div className="rte__group">
          <ToolButton
            icon={Heading1}
            label="Heading 1"
            active={block === 'h1'}
            onAction={() => applyBlock(block === 'h1' ? 'p' : 'h1')}
          />
          <ToolButton
            icon={Heading2}
            label="Heading 2"
            active={block === 'h2'}
            onAction={() => applyBlock(block === 'h2' ? 'p' : 'h2')}
          />
          <ToolButton icon={Pilcrow} label="Paragraph" active={block === 'p'} onAction={() => applyBlock('p')} />
          <ToolButton
            icon={Quote}
            label="Quote"
            active={block === 'blockquote'}
            onAction={() => applyBlock(block === 'blockquote' ? 'p' : 'blockquote')}
          />
        </div>

        <span className="rte__divider" />

        <div className="rte__group">
          <ToolButton icon={Bold} label="Bold" active={formats.bold} onAction={() => exec('bold')} />
          <ToolButton icon={Italic} label="Italic" active={formats.italic} onAction={() => exec('italic')} />
          <ToolButton
            icon={Underline}
            label="Underline"
            active={formats.underline}
            onAction={() => exec('underline')}
          />
          <ToolButton
            icon={Strikethrough}
            label="Strikethrough"
            active={formats.strikeThrough}
            onAction={() => exec('strikeThrough')}
          />
        </div>

        <span className="rte__divider" />

        <div className="rte__group">
          <ToolButton
            icon={List}
            label="Bullet list"
            active={formats.insertUnorderedList}
            onAction={() => exec('insertUnorderedList')}
          />
          <ToolButton
            icon={ListOrdered}
            label="Numbered list"
            active={formats.insertOrderedList}
            onAction={() => exec('insertOrderedList')}
          />
        </div>

        <span className="rte__divider" />

        <div className="rte__group">
          <ToolButton
            icon={AlignLeft}
            label="Align left"
            active={formats.justifyLeft}
            onAction={() => exec('justifyLeft')}
          />
          <ToolButton
            icon={AlignCenter}
            label="Align centre"
            active={formats.justifyCenter}
            onAction={() => exec('justifyCenter')}
          />
          <ToolButton
            icon={AlignRight}
            label="Align right"
            active={formats.justifyRight}
            onAction={() => exec('justifyRight')}
          />
        </div>

        <span className="rte__divider" />

        <div className="rte__group">
          <ToolButton icon={Link2} label="Insert link" onAction={addLink} />
          <ToolButton icon={Minus} label="Horizontal rule" onAction={() => exec('insertHorizontalRule')} />
        </div>

        <span className="rte__divider" />

        <div className="rte__group">
          <ToolButton icon={Undo2} label="Undo" onAction={() => exec('undo')} />
          <ToolButton icon={Redo2} label="Redo" onAction={() => exec('redo')} />
          <ToolButton icon={Eraser} label="Clear formatting" onAction={() => exec('removeFormat')} />
        </div>
      </div>

      <div
        ref={editorRef}
        className="rte__area rich-content"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder ?? 'Start writing…'}
        onInput={emit}
        onKeyUp={refreshActive}
        onMouseUp={refreshActive}
        onFocus={refreshActive}
        onBlur={emit}
        onPaste={handlePaste}
        role="textbox"
        aria-multiline="true"
        aria-label="Content editor"
      />
    </div>
  );
};

export default RichTextEditor;
