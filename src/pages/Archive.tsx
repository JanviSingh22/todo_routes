import React from 'react';
import FileCard from '../components/FileCard/FileCard'; // adjust path if needed

interface Todo {
  id: string;
  text: string;
  done: boolean;
}

interface TodoFile {
  id: string;
  title: string;
  color: string;
  todos: Todo[];
  status: 'active' | 'archived' | 'trash';
}

interface ArchiveProps {
  files: TodoFile[];           // Already filtered to archived only in App.tsx
  onOpenFile: (id: string) => void;
}

const Archive: React.FC<ArchiveProps> = ({ files, onOpenFile }) => {
  return (
    <div>
      <h2>Archived Notes</h2>
      {files.length === 0 && <p>No archived notes</p>}
      <div className="file-stack">
        {files.map(file => (
          <FileCard
            key={file.id}
            title={file.title}
            color={file.color}
            onClick={() => onOpenFile(file.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default Archive;
