import { useState, useEffect, useRef, useMemo } from 'react'

// Issue 1: Inline API key (security issue)
// note: fixed with .env, but have to rotate the API_KEY
const API_KEY = import.meta.env.VITE_API_KEY

function App() {
  // Issue 2: State management bisa lebih baik
  // idea: menggunakan enum
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')
  
  // Issue 3: useEffect tanpa dependency array yang tepat
  // load when initial page load only
  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('todos')
    if (saved) {
      setTodos(JSON.parse(saved))
    }
  }, [])
  
  // Issue 4: useEffect yang terlalu sering run
  // update when todos list changed, skip initial page load
  const isFirstRender = useRef(true)
  useEffect(() => {
    if(isFirstRender.current) {
        isFirstRender.current = false
        return
    }
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])
  
  // Issue 5: Function yang tidak di-memoize, re-create setiap render
  const addTodo = () => {
    if (input.trim() === '') {
      alert('Please enter a todo')
      return
    }
    
    // Issue 6: Menggunakan Date.now() sebagai ID (bisa collision)
    // use randomUUID for universal unique
    const newTodo = {
      id: crypto.randomUUID(),
      text: input,
      completed: false,
      createdAt: new Date().toISOString()
    }
    
    setTodos([...todos, newTodo])
    setInput('')
  }
  
  // Issue 7: Tidak ada error handling
  // check if todo.id exists before filtering/mapping
  // set todos to empty array if it is not array
  const deleteTodo = (id) => {
    setTodos((Array.isArray(todos) ? todos : []).filter(todo => { 
        if(!todo.id) {
            alert("Warning: todo has no id")
            return true; // do not filter
        }
        else return todo.id !== id
    }))
  }
  
  const toggleTodo = (id) => {
    if(todos.length > 0) {
        setTodos((Array.isArray(todos) ? todos : []).map(todo => {
            if(!todo.id) {
                alert("Warning: todo has no id")
                return todo; // do not change
            }
            else return todo.id === id ? { ...todo, completed: !todo.completed } : todo
        }
        ))
    } 
  }
  
  // Issue 8: Logic filtering yang bisa dipindah ke useMemo
  // memorize on todos and filter state
  const getFilteredTodos = useMemo(() => {
    if (filter === 'active') {
      return todos.filter(todo => !todo.completed)
    }
    if (filter === 'completed') {
      return todos.filter(todo => todo.completed)
    }
    return todos
  }, [todos, filter])
  
  // Issue 9: Calculation yang tidak perlu di setiap render
  // skip: complexity O(2n), seharusnya tidak jadi masalah
  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length
  }
  
  // Issue 10: Inline event handler dengan arrow function (re-create setiap render)
  // Todo Add button should use arrow function
  return (
    <div className="app">
      <h1>My Todo List</h1>
      
      {/* Issue 11: Tidak ada label untuk accessibility 
          add aria-label for accessibility */}
      <div className="input-section">
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              addTodo()
            }
          }}
          placeholder="What needs to be done?"
          aria-label='Enter your task to be added to todo list'
        />
        <button onClick={() => addTodo()}>Add</button>
      </div>
      
      {/* Issue 12: Inline styles (inconsistent dengan CSS file) 
          Use class for filter button container, conditional CSS class for consistency */}
      <div className="filter-container">
        <button 
          onClick={() => setFilter('all')}
          className={ filter === 'all' ? 'button-active' : ''}
        >
          All
        </button>
        <button 
          onClick={() => setFilter('active')}
          className={ filter === 'active' ? 'button-active' : ''}
        >
          Active
        </button>
        <button 
          onClick={() => setFilter('completed')}
          className={ filter === 'completed' ? 'button-active' : ''}
        >
          Completed
        </button>
      </div>
      
      <div className="todo-list">
        {/* Issue 13: Tidak ada handling untuk empty state 
            empty state defaults to empty array [] */}
        {getFilteredTodos.map((todo) => (
          // Issue 14: Key menggunakan index bisa lebih baik dengan ID
          // no change: key menggunakan id sudah guarantee uniqueness
          <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <input 
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            {/* Issue 15: Potential XSS jika text dari user input 
                fix: just set todo.text between span element */}
            <span>{todo.text}</span>
            <button 
              className="delete-btn"
              onClick={() => deleteTodo(todo.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      
      <div className="stats">
        <p>Total: {stats.total} | Active: {stats.active} | Completed: {stats.completed}</p>
      </div>
      
      {/* Issue 16: Debug code yang tertinggal */}
      {console.log('Rendering with todos:', todos)}
      {console.log('API Key:', API_KEY)}
    </div>
  )
}

export default App
