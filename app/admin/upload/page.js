'use client';

import { useState } from 'react';
import * as admin from '@/lib/services/admin';
import { PageHead, RecordForm, JsonView } from '@/components/admin/kit';
import s from '../admin.module.css';

export default function UploadPage() {
  const [result, setResult] = useState(null);
  return (
    <div>
      <PageHead title="Upload file" />
      <section className={s.actionBox}>
        <RecordForm
          fields={[
            { name: 'folder', type: 'select', options: ['content', 'products', 'astrologers', 'avatars', 'others'] },
            { name: 'file', type: 'file' },
            { name: 'old_file', help: 'optional: path of a file this replaces (it will be deleted)' },
          ]}
          submitLabel="Upload"
          onSubmit={async (b, files) => {
            if (!files.file) throw new Error('Choose a file first.');
            const res = await admin.uploadFile(files.file, b.folder || 'content', b.old_file || '');
            setResult(res?.data ?? res);
            return res;
          }}
        />
      </section>
      {result && (
        <>
          <h2 style={{ fontSize: '1.1rem', marginTop: 20 }}>Result</h2>
          <JsonView value={result} />
        </>
      )}
    </div>
  );
}
