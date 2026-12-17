'use client';

import { useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
  FiBold,
  FiItalic,
  FiList,
  FiCornerUpLeft,
  FiCornerUpRight,
} from 'react-icons/fi';
import FormError from '@/components/ui/FormError';
import Label from '@/components/ui/Label';

type Props = {
  name: string;
  label: string;
  placeholder?: string;
  maxLength?: number;
};

type EditorFieldProps = {
  value: string;
  onChange: (html: string) => void;
  onBlur: () => void;
  placeholder: string;
  hasError: boolean;
  maxLength: number;
};

function TipTapEditorField({
  value,
  onChange,
  onBlur,
  placeholder,
  hasError,
  maxLength,
}: EditorFieldProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value || '',
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
    onBlur,
    editorProps: {
      attributes: {
        class:
          'tiptap-editor min-h-[200px] max-h-[420px] overflow-y-auto px-4 py-3 text-sm text-ink focus:outline-none',
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    const currentHtml = editor.getHTML();
    if (value !== currentHtml && (value || '') !== (currentHtml === '<p></p>' ? '' : currentHtml)) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  const plainTextLength = editor?.getText().trim().length ?? 0;

  const toolbarBtn = (isActive: boolean) =>
    `px-2 py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center transition-colors ${
      isActive
        ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
        : 'text-muted hover:text-ink hover:bg-surface-subtle'
    }`;

  return (
    <div
      className={`rounded-xl border overflow-hidden bg-surface transition-all duration-150 ${
        hasError
          ? 'border-danger ring-2 ring-danger/15'
          : 'border-border focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10'
      }`}
    >
      {/* Toolbar */}
      <div className='flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-border bg-canvas/70 dark:bg-surface-subtle/60'>
        <button
          type='button'
          title='Bold'
          aria-label='Bold'
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={toolbarBtn(Boolean(editor?.isActive('bold')))}
        >
          <FiBold className='w-3.5 h-3.5' />
        </button>
        <button
          type='button'
          title='Italic'
          aria-label='Italic'
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={toolbarBtn(Boolean(editor?.isActive('italic')))}
        >
          <FiItalic className='w-3.5 h-3.5' />
        </button>

        <div className='w-px h-4 bg-border mx-1' />

        <button
          type='button'
          title='Heading 2'
          aria-label='Heading 2'
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={toolbarBtn(
            Boolean(editor?.isActive('heading', { level: 2 }))
          )}
        >
          H2
        </button>
        <button
          type='button'
          title='Heading 3'
          aria-label='Heading 3'
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={toolbarBtn(
            Boolean(editor?.isActive('heading', { level: 3 }))
          )}
        >
          H3
        </button>

        <div className='w-px h-4 bg-border mx-1' />

        <button
          type='button'
          title='Bullet List'
          aria-label='Bullet List'
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={toolbarBtn(Boolean(editor?.isActive('bulletList')))}
        >
          <FiList className='w-3.5 h-3.5' />
        </button>
        <button
          type='button'
          title='Numbered List'
          aria-label='Numbered List'
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={toolbarBtn(Boolean(editor?.isActive('orderedList')))}
        >
          1.
        </button>
        <button
          type='button'
          title='Quote'
          aria-label='Quote'
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          className={toolbarBtn(Boolean(editor?.isActive('blockquote')))}
        >
          &ldquo;&rdquo;
        </button>

        <div className='w-px h-4 bg-border mx-1' />

        <button
          type='button'
          title='Undo'
          aria-label='Undo'
          onClick={() => editor?.chain().focus().undo().run()}
          disabled={!editor?.can().undo()}
          className='px-2 py-1.5 rounded-md text-muted hover:text-ink hover:bg-surface-subtle disabled:opacity-40 transition-colors'
        >
          <FiCornerUpLeft className='w-3.5 h-3.5' />
        </button>
        <button
          type='button'
          title='Redo'
          aria-label='Redo'
          onClick={() => editor?.chain().focus().redo().run()}
          disabled={!editor?.can().redo()}
          className='px-2 py-1.5 rounded-md text-muted hover:text-ink hover:bg-surface-subtle disabled:opacity-40 transition-colors'
        >
          <FiCornerUpRight className='w-3.5 h-3.5' />
        </button>
      </div>

      {/* Editable Content */}
      <EditorContent editor={editor} />

      {/* Footer Character Count */}
      <div className='px-3.5 py-1.5 border-t border-border bg-canvas/40 flex items-center justify-between text-[11px] text-muted'>
        <span>Supports headings, bold, italic, and lists</span>
        <span className={plainTextLength > maxLength ? 'text-danger font-semibold' : ''}>
          {plainTextLength.toLocaleString()} / {maxLength.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

export default function RichTextEditor({
  name,
  label,
  placeholder = 'Write a clear role overview, key responsibilities, requirements, and benefits...',
  maxLength = 10000,
}: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const errorMessage = fieldState.error?.message;
        const hasError = Boolean(errorMessage);
        return (
          <div className='w-full'>
            <Label id={name} value={label} isError={hasError} />
            <TipTapEditorField
              value={field.value || ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={placeholder}
              hasError={hasError}
              maxLength={maxLength}
            />
            {errorMessage && (
              <FormError
                id={`${name}-error`}
                className='mt-1.5 block'
                message={errorMessage}
              />
            )}
          </div>
        );
      }}
    />
  );
}
