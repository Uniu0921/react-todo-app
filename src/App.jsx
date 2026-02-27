import "./App.css";
import { useState, useEffect } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

/* ======================
   Sortable Item
====================== */
function SortableItem({
  todo,
  toggleTodo,
  deleteTodo,
  editingId,
  setEditingId,
  updateTodo
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        todo-item
        ${todo.completed ? "done" : ""}
        ${todo.priority === "高" ? "priority-high" : ""}
        ${todo.priority === "中" ? "priority-medium" : ""}
        ${todo.priority === "低" ? "priority-low" : ""}
      `}
    >
      {/* ドラッグハンドル */}
      <span
        {...attributes}
        {...listeners}
        style={{ cursor: "grab", padding: "8px" }}
      >
      </span>

      {/* 完了チェック */}
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
      />

      {/* 編集 */}
      {editingId === todo.id ? (
        <input
          value={todo.text}
          autoFocus
          onChange={(e) =>
            updateTodo(todo.id, e.target.value)
          }
          onBlur={() => setEditingId(null)}
          onKeyDown={(e) =>
            e.key === "Enter" && setEditingId(null)
          }
        />
      ) : (
        <span
          onDoubleClick={() =>
            setEditingId(todo.id)
          }
        >
          {todo.text}
        </span>
      )}

      {todo.date && <small> {todo.date}</small>}
      <small>優先度：{todo.priority}</small>

     <button
  onClick={() => deleteTodo(todo.id)}
  className="delete-btn"
>
  ❌
</button>
    </div>
  );
}

/* ======================
   App
====================== */
export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [priority, setPriority] = useState("中");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);

  /* ===== localStorage ===== */
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "todos",
      JSON.stringify(todos)
    );
  }, [todos]);

  /* ===== 追加 ===== */
  const addTodo = () => {
    if (!text.trim()) return;

    setTodos([
      ...todos,
      {
        id: Date.now(),
        text,
        date,
        priority,
        completed: false
      }
    ]);

    setText("");
    setDate("");
  };

  /* ===== 完了 ===== */
  const toggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, completed: !t.completed }
          : t
      )
    );
  };

  /* ===== 編集 ===== */
  const updateTodo = (id, newText) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, text: newText } : t
      )
    );
  };

  /* ===== 削除 ===== */
  const deleteTodo = (id) => {
    setTodos((prev) =>
      prev.filter((t) => t.id !== id)
    );
  };

  /* ===== フィルター ===== */
  const filteredTodos =
    filter === "active"
      ? todos.filter((t) => !t.completed)
      : todos;

  /* ===== 並び替え（完全安定版） ===== */
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    setTodos((items) => {
      const oldIndex = items.findIndex(
        (i) => i.id === active.id
      );
      const newIndex = items.findIndex(
        (i) => i.id === over.id
      );

      return arrayMove(items, oldIndex, newIndex);
    });
  };

  return (
    <div className="app">
      <h1>📚 ToDoリスト</h1>

      {/* 入力 */}
 <div className="input-area">

  <input
    value={text}
    onChange={(e) => setText(e.target.value)}
    placeholder="タスク"
  />

  <label className="label">
    〆日：
  </label>
  <input
    type="date"
    value={date}
    onChange={(e) => setDate(e.target.value)}
  />

  <label className="label">
    優先度：
  </label>
  <select
    value={priority}
    onChange={(e) => setPriority(e.target.value)}
  >
    <option>高</option>
    <option>中</option>
    <option>低</option>
  </select>

  <button className="add-btn" onClick={addTodo}>
  追加
</button>

</div>
      {/* フィルター */}
    <div className="filter-area">
  <button onClick={() => setFilter("all")}>全て</button>
  <button onClick={() => setFilter("active")}>未完了</button>
</div>

      {/* DnD */}
      <DndContext
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={filteredTodos.map(
            (t) => t.id
          )}
          strategy={
            verticalListSortingStrategy
          }
        >
          {filteredTodos.map((todo) => (
            <SortableItem
              key={todo.id}
              todo={todo}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
              editingId={editingId}
              setEditingId={setEditingId}
              updateTodo={updateTodo}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
