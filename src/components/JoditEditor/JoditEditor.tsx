import React, { useMemo } from 'react';
import Jodit from 'jodit-react';
import type { JoditEditorProps } from 'jodit-react';
import './JoditEditor.scss';

type JoditConfig = JoditEditorProps['config'];

interface RichEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/**
 * Jodit WYSIWYG editor, themed to match the admin panel.
 *
 * Two things matter when wrapping jodit-react:
 *
 * 1. `config` MUST be a stable reference. jodit-react creates the editor in an
 *    effect keyed on `config`, so an inline object literal tears the instance
 *    down and rebuilds it on every render — losing focus and the undo stack.
 *    Hence the useMemo.
 *
 * 2. The "Powered by Jodit" credit only renders when the status bar is on AND
 *    at least one of the counters/xpath is enabled (see Jodit's
 *    powered-by-jodit plugin), so those are set explicitly below rather than
 *    left to defaults that a future version might change.
 */
const JoditEditor: React.FC<RichEditorProps> = ({ value, onChange, placeholder }) => {
  const config = useMemo<JoditConfig>(
    () =>
      ({
        placeholder: placeholder ?? 'Start writing…',
        height: 460,
        minHeight: 340,
        readonly: false,
        spellcheck: true,
        toolbarAdaptive: true,
        toolbarSticky: false,
        // Status bar + counters keep the "Powered by Jodit" credit visible
        statusbar: true,
        hidePoweredByJodit: false,
        showCharsCounter: true,
        showWordsCounter: true,
        showXPathInStatusbar: false,
        // Paste Word/Docs content as clean HTML instead of interrogating the
        // admin with a dialog on every paste
        askBeforePasteHTML: false,
        askBeforePasteFromWord: false,
        defaultActionOnPaste: 'insert_clear_html',
        defaultActionOnPasteFromWord: 'insert_clear_html',
        buttons: [
          'bold',
          'italic',
          'underline',
          'strikethrough',
          '|',
          'paragraph',
          'fontsize',
          '|',
          'ul',
          'ol',
          '|',
          'outdent',
          'indent',
          'align',
          '|',
          'link',
          'hr',
          'table',
          '|',
          'undo',
          'redo',
          'eraser',
          '|',
          'source',
        ],
        // Same document typography as the read-only preview
        style: {
          fontFamily: "'Poppins', sans-serif",
          fontSize: '14.5px',
          lineHeight: 1.75,
          color: '#3d4265',
        },
      }),
    [placeholder],
  );

  return (
    <div className="jodit-shell">
      <Jodit value={value} config={config} onChange={onChange} />
    </div>
  );
};

export default JoditEditor;
