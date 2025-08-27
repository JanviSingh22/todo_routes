import React from 'react';
import FileCard from '../components/FileCard/FileCard'; // adjust path as needed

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

interface TrashProps {
  files: TodoFile[];  // already filtered to trash files in App.tsx
  onOpenFile: (id: string) => void;
}

const Trash: React.FC<TrashProps> = ({ files, onOpenFile }) => {
  return (
    <div>
      <h2>Trash</h2>
      {files.length === 0 && <p>No trashed notes</p>}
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

export default Trash;
