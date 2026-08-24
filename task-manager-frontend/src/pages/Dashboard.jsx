import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // --- THEME STATE ---
    const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

    // --- FORM STATE ---
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Low');
    const [dueDate, setDueDate] = useState('');

    // --- FILTER, SORT & PAGINATION STATE ---
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    // NEW: Sorting & Pagination States
    const [sortBy, setSortBy] = useState('dueDate');
    const [sortOrder, setSortOrder] = useState('asc');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/auth');
    };

    const toggleTheme = () => {
        const newTheme = !isDarkMode;
        setIsDarkMode(newTheme);
        localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    };

    const theme = {
        bg: isDarkMode ? '#121212' : '#f4f4f9',
        cardBg: isDarkMode ? '#1e1e1e' : '#fff',
        text: isDarkMode ? '#f8f9fa' : '#333',
        subText: isDarkMode ? '#aaa' : '#555',
        border: isDarkMode ? '#333' : '#ddd',
        inputBg: isDarkMode ? '#2c2c2c' : '#fff',
        inputBorder: isDarkMode ? '#444' : '#ccc',
        bannerBg: isDarkMode ? '#1a1a1a' : '#e9ecef',
        pillBg: isDarkMode ? '#333' : '#e9ecef'
    };

    const fetchAnalytics = async () => {
        try {
            const response = await API.get('/tasks/analytics');
            setAnalytics(response.data);
        } catch (err) {
            console.error('Failed to fetch analytics', err);
        }
    };

    // --- UPDATED FETCH TASKS (Includes Sort & Pagination) ---
    const fetchTasks = async () => {
        try {
            const params = { page, limit: 5 }; // Show 5 tasks per page
            if (searchQuery) params.search = searchQuery;
            if (statusFilter) params.status = statusFilter;
            if (priorityFilter) params.priority = priorityFilter;
            if (sortBy) params.sortBy = sortBy;
            if (sortOrder) params.sortOrder = sortOrder;

            const response = await API.get('/tasks', { params });

            // Defensively handle the response structure
            const fetchedTasks = response.data.tasks ? response.data.tasks : response.data;
            setTasks(fetchedTasks);
            setTotalPages(response.data.totalPages || 1);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch tasks.');
            setLoading(false);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await API.post('/tasks', { title, description, status: 'Todo', priority, dueDate });
            fetchTasks(); // Refresh list to respect current sort/pagination
            fetchAnalytics();
            setTitle(''); setDescription(''); setPriority('Low'); setDueDate('');
        } catch (err) {
            console.error(err);
            alert('Failed to create task');
        }
    };

    const handleUpdateStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Todo' ? 'Done' : 'Todo';
        try {
            await API.put(`/tasks/${id}`, { status: newStatus });
            fetchTasks(); // Refresh to respect filters
            fetchAnalytics();
        } catch (err) {
            console.error(err);
            alert('Failed to update task');
        }
    };

    const handleDeleteTask = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await API.delete(`/tasks/${id}`);
            fetchTasks(); // Refresh list
            fetchAnalytics();
        } catch (err) {
            console.error(err);
            alert('Failed to delete task');
        }
    };

    // Refetch tasks if the Page, SortBy, or SortOrder changes!
    useEffect(() => {
        fetchTasks();
    }, [page, sortBy, sortOrder]);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    useEffect(() => {
        document.body.style.backgroundColor = theme.bg;
        document.body.style.color = theme.text;
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        document.body.style.margin = '0';
    }, [isDarkMode, theme.bg, theme.text]);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '5rem', color: theme.text }}>Loading tasks...</div>;

    // Reset to page 1 when clicking the manual search button
    const handleSearchClick = () => {
        setPage(1);
        fetchTasks();
    }
    const today = new Date().toISOString().split('T')[0];

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            {/* Header & Analytics (Unchanged) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: theme.text }}>My Tasks</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={toggleTheme} style={{ padding: '0.5rem 1rem', backgroundColor: isDarkMode ? '#f8f9fa' : '#333', color: isDarkMode ? '#000' : '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                        {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                    </button>
                    <button onClick={handleLogout} style={{ padding: '0.5rem 1rem', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
                </div>
            </div>

            {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

            {analytics && (
                <div style={{ display: 'flex', justifyContent: 'space-around', backgroundColor: theme.bannerBg, padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: theme.subText }}>Total Tasks</h4>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.text }}>{analytics.totalTasks}</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: theme.subText }}>Completed</h4>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#28a745' }}>{analytics.completedTasks}</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: theme.subText }}>Pending</h4>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ffc107' }}>{analytics.pendingTasks}</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: theme.subText }}>Progress</h4>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#007bff' }}>{analytics.completionPercentage}</span>
                    </div>
                </div>
            )}

            {/* Create Task Form (Unchanged) */}
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem', padding: '1.5rem', backgroundColor: theme.cardBg, borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3 style={{ margin: 0, color: theme.text }}>Add a New Task</h3>
                <input type="text" placeholder="Task Title" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ padding: '0.75rem', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }} />
                <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ padding: '0.75rem', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }} />

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: '0.75rem', flex: 1, backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }}>
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">High Priority</option>
                    </select>
                    <input type="date" value={dueDate} min={today} onChange={(e) => setDueDate(e.target.value)} required style={{ padding: '0.75rem', flex: 1, backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }} />                </div>
                <button type="submit" style={{ padding: '0.75rem', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Create Task</button>
            </form>

            {/* --- UPDATED: SEARCH, FILTER, & SORT BAR --- */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', padding: '1rem', backgroundColor: theme.cardBg, borderRadius: '8px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <input type="text" placeholder="Search title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ padding: '0.75rem', flex: 2, minWidth: '150px', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }} />

                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '0.75rem', flex: 1, minWidth: '120px', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }}>
                    <option value="">All Statuses</option>
                    <option value="Todo">Todo</option>
                    <option value="Done">Done</option>
                </select>

                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} style={{ padding: '0.75rem', flex: 1, minWidth: '120px', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }}>
                    <option value="">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>

                {/* NEW: Sorting Dropdowns */}
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: '0.75rem', flex: 1, minWidth: '120px', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }}>
                    <option value="dueDate">Sort by Due Date</option>
                    <option value="priority">Sort by Priority</option>
                    <option value="createdAt">Sort by Creation</option>
                </select>

                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} style={{ padding: '0.75rem', flex: 1, minWidth: '100px', backgroundColor: theme.inputBg, color: theme.text, border: `1px solid ${theme.inputBorder}`, borderRadius: '4px' }}>
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                </select>

                <button onClick={handleSearchClick} style={{ padding: '0.75rem 1.5rem', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                    Apply
                </button>
            </div>

            {/* Task List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {tasks.length === 0 ? (
                    <p style={{ textAlign: 'center', color: theme.subText }}>No tasks found.</p>
                ) : (
                    tasks.map((task) => (
                        <div key={task._id} style={{ padding: '1rem', border: `1px solid ${theme.border}`, borderRadius: '8px', backgroundColor: theme.cardBg, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ margin: '0 0 0.5rem 0', color: theme.text }}>{task.title}</h3>
                            <p style={{ margin: '0 0 1rem 0', color: theme.subText }}>{task.description}</p>
                            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
                                <span style={{ padding: '0.25rem 0.5rem', backgroundColor: theme.pillBg, color: theme.text, borderRadius: '4px' }}>Status: <strong>{task.status}</strong></span>
                                <span style={{ padding: '0.25rem 0.5rem', backgroundColor: theme.pillBg, color: theme.text, borderRadius: '4px' }}>Priority: <strong>{task.priority}</strong></span>
                                <span style={{ padding: '0.25rem 0.5rem', backgroundColor: theme.pillBg, color: theme.text, borderRadius: '4px' }}>Due: <strong>{new Date(task.dueDate).toLocaleDateString()}</strong></span>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                <button onClick={() => handleUpdateStatus(task._id, task.status)} style={{ padding: '0.4rem 0.8rem', backgroundColor: task.status === 'Done' ? '#ffc107' : '#28a745', color: task.status === 'Done' ? '#000' : '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>
                                    {task.status === 'Done' ? 'Mark as Todo' : 'Mark as Done'}
                                </button>
                                <button onClick={() => handleDeleteTask(task._id)} style={{ padding: '0.4rem 0.8rem', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>Delete</button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* --- NEW: PAGINATION CONTROLS --- */}
            {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        style={{ padding: '0.5rem 1rem', backgroundColor: page === 1 ? theme.pillBg : '#007bff', color: page === 1 ? theme.subText : 'white', border: 'none', borderRadius: '4px', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                    >
                        Previous
                    </button>

                    <span style={{ color: theme.text, fontWeight: 'bold' }}>
                        Page {page} of {totalPages}
                    </span>

                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(page + 1)}
                        style={{ padding: '0.5rem 1rem', backgroundColor: page === totalPages ? theme.pillBg : '#007bff', color: page === totalPages ? theme.subText : 'white', border: 'none', borderRadius: '4px', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default Dashboard;