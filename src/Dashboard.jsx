
import { useState, useEffect, useCallback } from 'react';
import './Dashboard.css';

function Dashboard({ onLogout }) {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = String(user.id || user._id || '');

  const [isAdmin, setIsAdmin] = useState(false);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('az');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit User States
  const [editingUser, setEditingUser] = useState(null);

  // Add User States
  const [addingUser, setAddingUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
  });

  // Common Message and Saving States
  const [editMessage, setEditMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 3;

  // Statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    adminUsers: 0,
  });

  // Fetch All Users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        'http://localhost:5000/api/users',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch users');
      }

      const fetchedUsers = data.users || [];
      setUsers(fetchedUsers);

      const currentUser = fetchedUsers.find(
        (item) => String(item._id) === currentUserId
      );

      setIsAdmin(currentUser?.role === 'admin');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  // Fetch Statistics
  const fetchStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        'http://localhost:5000/api/users/stats',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch statistics');
      }

      setStats({
        totalUsers: data.totalUsers ?? 0,
        activeUsers: data.activeUsers ?? 0,
        inactiveUsers: data.inactiveUsers ?? 0,
        adminUsers: data.adminUsers ?? 0,
      });
    } catch (error) {
      console.error('Statistics Error:', error.message);
    }
  }, []);

  // Load Users and Statistics
  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, [fetchUsers, fetchStats]);

  // Refresh
  const handleRefresh = () => {
    setEditMessage('');
    fetchUsers();
    fetchStats();
  };

  // Add New User
  const handleAddUser = async (e) => {
    e.preventDefault();

    if (!isAdmin || saving) return;

    setEditMessage('');
    setSaving(true);

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        'http://localhost:5000/api/users',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: newUser.name.trim(),
            email: newUser.email.trim(),
            password: newUser.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add user');
      }

      if (data.user) {
        setUsers((previousUsers) => [
          ...previousUsers,
          data.user,
        ]);
      } else {
        await fetchUsers();
      }

      setAddingUser(false);

      setNewUser({
        name: '',
        email: '',
        password: '',
      });

      setCurrentPage(1);
      setEditMessage('User added successfully!');

      await fetchStats();
    } catch (error) {
      setEditMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit User
  const handleEdit = (selectedUser) => {
    setEditingUser({
      id: selectedUser._id,
      name: selectedUser.name || '',
      email: selectedUser.email || '',
    });

    setEditMessage('');
  };

  // Update User
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingUser || saving) return;

    setEditMessage('');
    setSaving(true);

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `http://localhost:5000/api/users/${editingUser.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingUser.name.trim(),
            email: editingUser.email.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update user');
      }

      const updatedUser = data.user || {
        ...users.find(
          (item) => String(item._id) === String(editingUser.id)
        ),
        name: editingUser.name.trim(),
        email: editingUser.email.trim(),
      };

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          String(item._id) === String(editingUser.id)
            ? updatedUser
            : item
        )
      );

      setEditingUser(null);
      setEditMessage('User updated successfully!');

      fetchStats();
    } catch (error) {
      setEditMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete User
  const handleDelete = async (userId) => {
    if (!isAdmin) {
      setEditMessage('Only admin can delete users.');
      return;
    }

    if (String(userId) === currentUserId) {
      setEditMessage('You cannot delete your own account.');
      return;
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this user?'
    );

    if (!confirmDelete) return;

    try {
      setEditMessage('');

      const token = localStorage.getItem('token');

      const response = await fetch(
        `http://localhost:5000/api/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user');
      }

      setUsers((previousUsers) =>
        previousUsers.filter(
          (item) => String(item._id) !== String(userId)
        )
      );

      setEditMessage('User deleted successfully!');

      fetchStats();
    } catch (error) {
      setEditMessage(error.message);
    }
  };

  // Search Users
  const filteredUsers = users.filter((item) =>
    (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort Users
  const sortedUsers = [...filteredUsers].sort((a, b) =>
    sortOrder === 'az'
      ? (a.name || '').localeCompare(b.name || '')
      : (b.name || '').localeCompare(a.name || '')
  );

  // Pagination
  const totalPages = Math.ceil(sortedUsers.length / usersPerPage);
  const startIndex = (currentPage - 1) * usersPerPage;

  const currentUsers = sortedUsers.slice(
    startIndex,
    startIndex + usersPerPage
  );

  // Reset Page on Search or Sort
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortOrder]);

  // Keep Page Number Valid
  useEffect(() => {
    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Format Date
  const formatDate = (dateValue) => {
    if (!dateValue) return '—';

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // User Initial
  const getInitial = (name) =>
    (name || 'U').trim().charAt(0).toUpperCase();

  return (
    <div className="dashboard-container">

      {/* Glass Navigation Bar */}
      <nav className="dashboard-navbar">

        {/* Brand */}
        <div className="navbar-brand">

          <div className="navbar-logo">
            <i className="fa-solid fa-users"></i>
          </div>

          <div className="navbar-brand-info">
            <h2>User Management</h2>
          </div>

        </div>

        {/* Navbar Actions */}
        <div className="navbar-actions">

          {/* User Profile */}
          <div className="navbar-profile">

            <div className="navbar-profile-avatar">
              {getInitial(user.name || 'User')}
              <span className="profile-online-dot"></span>
            </div>

            <div className="navbar-profile-info">

              <span className="navbar-profile-name">
                {user.name || 'User'}
              </span>

      

            </div>

          </div>

          <div className="navbar-divider"></div>

          {/* Logout */}
          <button
            type="button"
            className="navbar-logout"
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
          >
            <i className="fa-solid fa-right-from-bracket"></i>
            <span>Logout</span>
          </button>

        </div>
      </nav>

      {/* Main Dashboard */}
      <main className="dashboard-card">

        {/* Welcome */}
        <div className="dashboard-welcome">
          <div>
            <h1>Welcome, {user.name || 'User'}!</h1>
          </div>
        </div>

        {/* Statistics */}
        <section className="statistics-section">

          <div className="statistics-container">

            <div className="statistics-card">
              <div className="statistics-icon total-icon">
                <i className="fa-solid fa-users"></i>
              </div>

              <div>
                <h3>Total Users</h3>
                <p>{loading ? '...' : stats.totalUsers}</p>
              </div>
            </div>

            <div className="statistics-card">
              <div className="statistics-icon active-icon">
                <i className="fa-solid fa-user-check"></i>
              </div>

              <div>
                <h3>Active Users</h3>
                <p>{loading ? '...' : stats.activeUsers}</p>
              </div>
            </div>

            <div className="statistics-card">
              <div className="statistics-icon inactive-icon">
                <i className="fa-solid fa-user-slash"></i>
              </div>

              <div>
                <h3>Inactive Users</h3>
                <p>{loading ? '...' : stats.inactiveUsers}</p>
              </div>
            </div>

            <div className="statistics-card">
              <div className="statistics-icon admin-icon">
                <i className="fa-solid fa-user-shield"></i>
              </div>

              <div>
                <h3>Admin Users</h3>
                <p>{loading ? '...' : stats.adminUsers}</p>
              </div>
            </div>

          </div>
        </section>

        {/* Users Section */}
        <section className="users-section">

          <div className="users-heading">

            {isAdmin && (
              <button
                type="button"
                className="add-user-btn"
                onClick={() => {
                  setNewUser({
                    name: '',
                    email: '',
                    password: '',
                  });

                  setEditMessage('');
                  setAddingUser(true);
                }}
              >
                <i className="fa-solid fa-user-plus"></i>
                <span>Add New User</span>
              </button>
            )}

          </div>

          {/* Search and Sort */}
          <div className="users-toolbar">

            <div className="search-wrapper">
              <i className="fa-solid fa-magnifying-glass"></i>

              <input
                type="text"
                className="user-search"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="user-sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="az">Name: A–Z</option>
              <option value="za">Name: Z–A</option>
            </select>

          </div>

          {/* Table Information */}
          <div className="table-information">
            <span>
              Showing {sortedUsers.length === 0 ? 0 : startIndex + 1}
              {' - '}
              {Math.min(startIndex + usersPerPage, sortedUsers.length)}
              {' of '}
              {sortedUsers.length} users
            </span>
          </div>

          {loading && (
            <p className="table-message">Loading users...</p>
          )}

          {error && (
            <p className="table-message error-message">{error}</p>
          )}

          {!loading && !error && users.length === 0 && (
            <p className="table-message">No users found.</p>
          )}

          {!loading && !error && users.length > 0 &&
            filteredUsers.length === 0 && (
              <p className="table-message">
                No matching users found.
              </p>
            )}

          {/* Users Table */}
          {!loading && !error && currentUsers.length > 0 && (

            <div className="users-table-container">

              <table className="users-table">

                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Joined Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {currentUsers.map((item) => {

                    const isOwnAccount =
                      String(item._id) === currentUserId;

                    const canDelete = isAdmin && !isOwnAccount;

                    return (
                      <tr key={item._id}>

                        <td>
                          <div className="user-profile-cell">

                            <div className="user-avatar">
                              {getInitial(item.name)}
                            </div>

                            <div className="user-details">
                              <span className="user-name">
                                {item.name || 'Unknown User'}
                              </span>
                            </div>

                          </div>
                        </td>

                        <td>
                          <span className="user-email">
                            {item.email || '—'}
                          </span>
                        </td>

                        <td className="date-cell">
                          {formatDate(item.createdAt)}
                        </td>

                        <td>
                          <span
                            className={`status-badge ${
                              item.isActive === false
                                ? 'inactive'
                                : 'active'
                            }`}
                          >
                            <span className="status-dot"></span>

                            {item.isActive === false
                              ? 'Inactive'
                              : 'Active'}
                          </span>
                        </td>

                        <td>
                          <div className="user-actions">

                            <button
                              type="button"
                              className="table-edit-btn"
                              onClick={() => handleEdit(item)}
                              title="Edit User"
                              aria-label="Edit User"
                            >
                              <i className="fa-solid fa-pen"></i>
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              className="table-delete-btn"
                              onClick={() => handleDelete(item._id)}
                              disabled={!canDelete}
                              title={
                                isOwnAccount
                                  ? 'You cannot delete your own account'
                                  : !isAdmin
                                    ? 'Only admin can delete users'
                                    : 'Delete User'
                              }
                              aria-label="Delete User"
                            >
                              <i className="fa-solid fa-user-xmark"></i>
                              <span>Delete</span>
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}

                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (

            <div className="pagination">

              <button
                type="button"
                className="pagination-btn"
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <i className="fa-solid fa-chevron-left"></i>
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (

                <button
                  key={page}
                  type="button"
                  className={`pagination-btn ${
                    currentPage === page ? 'active' : ''
                  }`}
                  onClick={() => setCurrentPage(page)}
                  aria-current={currentPage === page ? 'page' : undefined}
                >
                  {page}
                </button>

              ))}

              <button
                type="button"
                className="pagination-btn"
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <i className="fa-solid fa-chevron-right"></i>
              </button>

            </div>
          )}

        </section>

        {editMessage && (
          <p className="dashboard-message">
            {editMessage}
          </p>
        )}

      </main>

      {/* Add New User Modal */}
      {addingUser && (

        <div className="edit-modal-overlay">

          <div className="edit-modal">

            <div className="edit-modal-header">

              <div>
                <h2>Add New User</h2>
                <p>Create a new user account</p>
              </div>

              <button
                type="button"
                className="edit-modal-close"
                onClick={() => setAddingUser(false)}
                disabled={saving}
                aria-label="Close"
              >
                &times;
              </button>

            </div>

            <form onSubmit={handleAddUser}>

              <div className="modal-form-group">
                <label>Full Name</label>

                <input
                  type="text"
                  placeholder="Enter full name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter email address"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Password</label>

                <input
                  type="password"
                  placeholder="Enter password (minimum 6 characters)"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      password: e.target.value,
                    })
                  }
                  minLength={6}
                  required
                />
              </div>

              <div className="edit-modal-actions">

                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setAddingUser(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Create User'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (

        <div className="edit-modal-overlay">

          <div className="edit-modal">

            <div className="edit-modal-header">

              <div>
                <h2>Edit User</h2>
                <p>Update user information</p>
              </div>

              <button
                type="button"
                className="edit-modal-close"
                onClick={() => setEditingUser(null)}
                aria-label="Close"
              >
                &times;
              </button>

            </div>

            <form onSubmit={handleUpdate}>

              <div className="modal-form-group">
                <label>Full Name</label>

                <input
                  type="text"
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="edit-modal-actions">

                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setEditingUser(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;
