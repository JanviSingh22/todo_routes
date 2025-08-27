import './App.css';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Archive from './pages/Archive';
import Trash from './pages/Trash';
import Header from './components/Header/Header';
import FileDialog from './components/FileDialog/FileDialog';
import SideBar from './components/SideBar/SideBar';
import { useState } from 'react';
import menuIcon from './assets/menu.png';

interface Todo {
  id: string;
  text: string;
  done: boolean;
}

export interface TodoFile {
  id: string;
  title: string;
  color: string;
  todos: Todo[];
  status: 'active' | 'archived' | 'trash';
}

function App() {
  const [files, setFiles] = useState<TodoFile[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [ambientColor, setAmbientColor] = useState('#ffffff');
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [newTodo, setNewTodo] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [editTodoText, setEditTodoText] = useState('');

  const activeFile = files.find(file => file.id === activeFileId);

  const archiveFile = (id: string) => {
    setFiles(files.map(file =>
      file.id === id ? { ...file, status: 'archived' } : file
    ));
    if (activeFileId === id) handleCloseFile();
  };

  const trashFile = (id: string) => {
    setFiles(files.map(file =>
      file.id === id ? { ...file, status: 'trash' } : file
    ));
    if (activeFileId === id) handleCloseFile();
  };

  const restoreFile = (id: string) => {
    setFiles(files.map(file =>
      file.id === id ? { ...file, status: 'active' } : file
    ));
  };

  const updateActiveFileTodos = (updater: (todos: Todo[]) => Todo[]) => {
    if (!activeFile) return;
    setFiles(files.map(file =>
      file.id === activeFile.id
        ? { ...file, todos: updater(file.todos) }
        : file
    ));
  };

  const handleAddTodo = () => {
    if (!newTodo.trim() || !activeFile) return;
    updateActiveFileTodos(todos => [
      ...todos,
      { id: crypto.randomUUID(), text: newTodo.trim(), done: false }
    ]);
    setNewTodo('');
  };

  const handleToggleTodo = (todoId: string) => {
    updateActiveFileTodos(todos =>
      todos.map(todo =>
        todo.id === todoId ? { ...todo, done: !todo.done } : todo
      )
    );
  };

  const handleSaveTodoEdit = (todoId: string) => {
    updateActiveFileTodos(todos =>
      todos.map(todo =>
        todo.id === todoId ? { ...todo, text: editTodoText } : todo
      )
    );
    setEditingTodoId(null);
    setEditTodoText('');
  };

  const handleDeleteTodo = (todoId: string) => {
    updateActiveFileTodos(todos =>
      todos.filter(todo => todo.id !== todoId)
    );
  };

  const handleCreateFile = (title: string, color: string) => {
    const newFile: TodoFile = {
      id: crypto.randomUUID(),
      title,
      color,
      todos: [],
      status: 'active',
    };
    setFiles(prev => [...prev, newFile]);
    setAmbientColor(color);
    setShowDialog(false);
    setActiveFileId(newFile.id);
  };

  const handleOpenFile = (id: string) => {
    const file = files.find(f => f.id === id);
    if (!file) return;
    setActiveFileId(id);
    setAmbientColor(file.color);
  };

  const handleCloseFile = () => {
    setActiveFileId(null);
    setAmbientColor('#ffffff');
    setNewTodo('');
    setEditingTodoId(null);
    setEditTodoText('');
  };

  const activeFiles = files.filter(file => file.status === 'active');
  const archivedFiles = files.filter(file => file.status === 'archived');
  const trashFiles = files.filter(file => file.status === 'trash');

  return (
    <>
      <div
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{
          position: 'fixed',
          top: '20px',
          left: '20px',
          zIndex: 1000,
          cursor: 'pointer',
          background: 'transparent',
        }}
      >
        <img src={menuIcon} alt="Menu" style={{ width: 24, height: 24 }} />
      </div>

      <SideBar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        files={files}
        onOpenFile={(id: string) => {
          handleOpenFile(id);
          setSidebarOpen(false);
        }}
        onDeleteFile={(id: string) => {
          setFiles(files.filter(f => f.id !== id));
          if (activeFileId === id) handleCloseFile();
          setSidebarOpen(false);
        }}
      />

      <div
        className="app-wrapper"
        style={{
          backgroundColor: ambientColor,
          filter: activeFile ? 'blur(4px)' : 'none',
          pointerEvents: activeFile ? 'none' : 'auto',
          transition: 'background-color 0.3s ease',
          minHeight: '100vh',
          paddingLeft: sidebarOpen ? 280 : 0,
          transitionProperty: 'padding-left',
          transitionDuration: '0.3s',
          transitionTimingFunction: 'ease',
        }}
      >
        <Header ambientColor={ambientColor} />

        <div className="main-content">
          <div className="dialog-box" onClick={() => setShowDialog(true)}>
            Take a note...
          </div>
          {showDialog && (
            <FileDialog onClose={() => setShowDialog(false)} onCreate={handleCreateFile} />
          )}

          <Routes>
            <Route path="/" element={<Home files={activeFiles} onOpenFile={handleOpenFile} />} />
            <Route path="/archive" element={<Archive files={archivedFiles} onOpenFile={handleOpenFile} />} />
            <Route path="/trash" element={<Trash files={trashFiles} onOpenFile={handleOpenFile} />} />
          </Routes>
        </div>
      </div>

      {activeFile && (
        <div className="file-modal-overlay" onClick={handleCloseFile}>
          <div
            className="file-modal"
            style={{ backgroundColor: activeFile.color }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ color: '#070707ff', margin: 0 }}>{activeFile.title}</h2>
              <button onClick={handleCloseFile} className="close-btn close-btn-top">✕</button>
            </div>

            {/* Todo input */}
            {activeFile.status !== 'trash' && (
              <div style={{ display: 'flex', gap: 8, margin: '16px 0' }}>
                <input
                  type="text"
                  value={newTodo}
                  onChange={e => setNewTodo(e.target.value)}
                  placeholder="Add a todo..."
                  style={{
                    flex: 1,
                    padding: 8,
                    borderRadius: 6,
                    border: '1px solid #ccc',
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleAddTodo();
                  }}
                />
                <button onClick={handleAddTodo} className="close-btn">Add</button>
              </div>
            )}

            {/* Todo List */}
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {activeFile.todos.map(todo => (
                <li key={todo.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => handleToggleTodo(todo.id)}
                    disabled={activeFile.status === 'trash'}
                  />
                  {editingTodoId === todo.id ? (
                    <input
                      type="text"
                      value={editTodoText}
                      autoFocus
                      onChange={e => setEditTodoText(e.target.value)}
                      onBlur={() => handleSaveTodoEdit(todo.id)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleSaveTodoEdit(todo.id);
                        if (e.key === 'Escape') setEditingTodoId(null);
                      }}
                      style={{
                        flex: 1,
                        padding: 6,
                        borderRadius: 4,
                        border: '1px solid #aaa',
                      }}
                    />
                  ) : (
                    <span
                      onDoubleClick={() => {
                        if (activeFile.status !== 'trash') {
                          setEditingTodoId(todo.id);
                          setEditTodoText(todo.text);
                        }
                      }}
                      style={{
                        flex: 1,
                        textDecoration: todo.done ? 'line-through' : 'none',
                        cursor: activeFile.status !== 'trash' ? 'pointer' : 'default',
                      }}
                    >
                      {todo.text}
                    </span>
                  )}
                  {activeFile.status !== 'trash' && (
                    <button
                      onClick={() => handleDeleteTodo(todo.id)}
                      className="close-btn"
                      style={{ backgroundColor: '#d32f2f' }}
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {/* Footer Actions */}
            <div style={{ display: 'flex', gap: 8 }}>
              {activeFile.status === 'active' && (
                <>
                  <button onClick={() => archiveFile(activeFile.id)} className="close-btn">Archive</button>
                  <button onClick={() => trashFile(activeFile.id)} className="close-btn" style={{ backgroundColor: '#d32f2f' }}>Trash</button>
                </>
              )}
              {activeFile.status === 'archived' && (
                <>
                  <button onClick={() => restoreFile(activeFile.id)} className="close-btn">Restore</button>
                  <button onClick={() => trashFile(activeFile.id)} className="close-btn" style={{ backgroundColor: '#d32f2f' }}>Trash</button>
                </>
              )}
              {activeFile.status === 'trash' && (
                <>
                  <button onClick={() => restoreFile(activeFile.id)} className="close-btn">Restore</button>
                  <button
                    onClick={() => {
                      setFiles(files.filter(f => f.id !== activeFile.id));
                      handleCloseFile();
                    }}
                    className="close-btn"
                    style={{ backgroundColor: '#d32f2f' }}
                  >
                    Delete Permanently
                  </button>
                </>
              )}
              <button onClick={handleCloseFile} className="close-btn">Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
