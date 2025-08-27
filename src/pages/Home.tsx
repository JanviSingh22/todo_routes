import React from 'react';
import FileCard from '../components/FileCard/FileCard'; // adjust the path if needed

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

interface HomeProps {
  files: TodoFile[];
  onOpenFile: (id: string) => void;
}

const Home: React.FC<HomeProps> = ({ files, onOpenFile }) => {
  // Filter active notes
  const activeFiles = files.filter(file => file.status === 'active');

  return (
    <div>
      <h1>Notes</h1>
      {activeFiles.length === 0 && <p>No active notes yet!</p>}
      <div className="file-stack">
        {activeFiles.map(file => (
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

export default Home;
