'use client';
import { useEffect, useState, useCallback } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask, Task } from '../lib/api';

type FilterStatus = 'all' | 'done' | 'undone';
type SortOrder = 'asc' | 'desc' | 'none';

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    loadTasks();
  }, []);

  const filterAndSortTasks = useCallback(() => {
    let result = tasks;

    if (searchTerm) {
      result = result.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus === 'done') {
      result = result.filter(task => task.done);
    } else if (filterStatus === 'undone') {
      result = result.filter(task => !task.done);
    }

    if (sortOrder !== 'none') {
      result = [...result].sort((a, b) => {
        if (sortOrder === 'asc') {
          return a.priority - b.priority;
        } else {
          return b.priority - a.priority;
        }
      });
    }

    setFilteredTasks(result);
  }, [tasks, searchTerm, filterStatus, sortOrder]);

  useEffect(() => {
    filterAndSortTasks();
  }, [filterAndSortTasks]);

  const loadTasks = async () => {
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };


  const addTask = async () => {
    if (!newTitle.trim()) return;
    try {
      await createTask(newTitle.trim(), newPriority);
      setNewTitle('');
      setNewPriority(5);
      await loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTaskDone = async (task: Task) => {
    try {
      await updateTask(task.id, { done: !task.done });
      await loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const removeTask = async (id: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteTask(id);
      await loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const updateTaskPriority = async (id: number, priority: number) => {
    try {
      await updateTask(id, { priority });
      await loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setSortOrder('none');
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return 'bg-red-100 text-red-800 border-red-300';
    if (priority >= 6) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (priority >= 4) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-green-100 text-green-800 border-green-300';
  };

  const getPriorityLabel = (priority: number) => {
    if (priority >= 9) return 'Critical';
    if (priority >= 7) return 'High';
    if (priority >= 5) return 'Medium';
    if (priority >= 3) return 'Low';
    return 'Minimal';
  };

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.done).length,
    undone: tasks.filter(t => !t.done).length,
  };

  if (!isMounted || isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Task Manager</h1>
        <div className="animate-pulse">
          <div className="h-12 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-200 rounded mb-2"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Task Manager</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Add New Task</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            className="flex-1 border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter task description..."
          />
          <div className="flex gap-4">
            <select
              className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={newPriority}
              onChange={(e) => setNewPriority(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(p => (
                <option key={p} value={p}>
                  Priority {p} - {getPriorityLabel(p)}
                </option>
              ))}
            </select>
            <button
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition duration-200 disabled:bg-gray-400"
              onClick={addTask}
              disabled={!newTitle.trim()}
            >
              Add Task
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-gray-600">Total Tasks</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{stats.done}</div>
          <div className="text-gray-600">Completed</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">{stats.undone}</div>
          <div className="text-gray-600">Pending</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">{filteredTasks.length}</div>
          <div className="text-gray-600">Filtered</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1">
            <input
              type="text"
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks..."
            />
          </div>

          <select
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
          >
            <option value="all">All Tasks</option>
            <option value="done">Completed Only</option>
            <option value="undone">Pending Only</option>
          </select>

          <select
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
          >
            <option value="none">No Sorting</option>
            <option value="asc">Priority: Low to High</option>
            <option value="desc">Priority: High to Low</option>
          </select>

          <button
            onClick={clearFilters}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-lg transition duration-200"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filters'}
            </h3>
            <p className="text-gray-500">
              {tasks.length === 0 
                ? 'Get started by adding your first task above!' 
                : 'Try adjusting your search or filters'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`p-4 hover:bg-gray-50 transition duration-200 ${
                  task.done ? 'bg-green-50' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTaskDone(task)}
                      className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    
                    <span
                      className={`flex-1 ${task.done ? 'line-through text-gray-500' : 'text-gray-800'}`}
                    >
                      {task.title}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(task.priority)}`}>
                        {task.priority} - {getPriorityLabel(task.priority)}
                      </span>
                      
                      <div className="flex space-x-1">
                        <button
                          onClick={() => updateTaskPriority(task.id, Math.max(1, task.priority - 1))}
                          disabled={task.priority <= 1}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          -
                        </button>
                        <button
                          onClick={() => updateTaskPriority(task.id, Math.min(10, task.priority + 1))}
                          disabled={task.priority >= 10}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        task.done
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {task.done ? 'Completed' : 'Pending'}
                    </span>

                    <button
                      onClick={() => removeTask(task.id)}
                      className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition duration-200"
                      title="Delete task"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 text-center text-gray-600 text-sm">
        Showing {filteredTasks.length} of {tasks.length} tasks
        {searchTerm && ` • Searching for "${searchTerm}"`}
        {filterStatus !== 'all' && ` • Filter: ${filterStatus}`}
        {sortOrder !== 'none' && ` • Sorted: ${sortOrder === 'asc' ? 'Low to High' : 'High to Low'}`}
      </div>
    </div>
  );
}