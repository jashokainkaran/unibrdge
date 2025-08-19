import React, { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CalendarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { supabase, api } from '../../lib/supabase';
import toast from 'react-hot-toast';
import DatabaseSetup from '../../components/DatabaseSetup';

const AdminBatches = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDatabaseSetup, setShowDatabaseSetup] = useState(false);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newBatch, setNewBatch] = useState({
    name: '',
    department: '',
    year: new Date().getFullYear(),
    capacity: '',
    fees: ''
  });

  // Fetch batches from database
  const fetchBatches = async () => {
    try {
      setLoading(true);
      console.log('Fetching batches...');
      const data = await api.getBatches();
      console.log('Fetched batches:', data);
      setBatches(data || []);
    } catch (error) {
      console.error('Error fetching batches:', error);
      if (error.message.includes('does not exist') || error.message.includes('PGRST116')) {
        setShowDatabaseSetup(true);
      } else {
        toast.error(`Failed to fetch batches: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  // Create new batch
  const createBatch = async () => {
    try {
      console.log('Starting batch creation...');
      
      // Validate required fields (only the ones that exist in the database)
      if (!newBatch.name || !newBatch.department) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Prepare batch data with only fields that exist in the database schema
      const batchData = {
        name: newBatch.name.trim(),
        department: newBatch.department.trim(),
        year: newBatch.year || new Date().getFullYear(),
        status: 'upcoming'
      };

      // Add optional fields only if they have values
      if (newBatch.capacity && newBatch.capacity.trim()) {
        batchData.capacity = parseInt(newBatch.capacity);
      }
      if (newBatch.fees && newBatch.fees.trim()) {
        batchData.fees = parseFloat(newBatch.fees);
      }

      console.log('Batch data prepared (no code):', batchData);

      // Create batch using api helper
      const result = await api.createBatch(batchData);
      console.log('Batch creation result:', result);

      toast.success('Batch created successfully!');
      
      // Reset form and close modal
      setNewBatch({
        name: '',
        department: '',
        year: new Date().getFullYear(),
        capacity: '',
        fees: ''
      });
      setShowCreateModal(false);
      
      // Refresh batches list
      await fetchBatches();

    } catch (error) {
      console.error('Error creating batch:', error);
      if (error.message.includes('does not exist') || error.message.includes('PGRST116')) {
        setShowDatabaseSetup(true);
      } else {
        toast.error(error.message || 'Failed to create batch');
      }
    }
  };

  // Delete batch
  const deleteBatch = async (batchId) => {
    if (!window.confirm('Are you sure you want to delete this batch? This action cannot be undone.')) {
      return;
    }

    try {
      await api.deleteBatch(batchId);
      toast.success('Batch deleted successfully!');
      await fetchBatches(); // Refresh the list
    } catch (error) {
      console.error('Error deleting batch:', error);
      toast.error('Failed to delete batch');
    }
  };

  // View batch details
  const viewBatchDetails = (batch) => {
    setSelectedBatch({...batch}); // Create a copy for editing
    setIsEditing(false);
    setShowDetailsModal(true);
  };

  // Start editing batch
  const startEditing = () => {
    setIsEditing(true);
  };

  // Cancel editing
  const cancelEditing = () => {
    setSelectedBatch({...batches.find(b => b.id === selectedBatch.id)}); // Reset to original
    setIsEditing(false);
  };

  // Save batch changes
  const saveBatchChanges = async () => {
    try {
      // Validate required fields (only the ones that exist in the database)
      if (!selectedBatch.name || !selectedBatch.department) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Prepare update data with only fields that exist in the database schema
      const updateData = {
        name: selectedBatch.name?.trim(),
        department: selectedBatch.department?.trim(),
        year: selectedBatch.year || new Date().getFullYear(),
        capacity: selectedBatch.capacity ? parseInt(selectedBatch.capacity) : null,
        fees: selectedBatch.fees ? parseFloat(selectedBatch.fees) : null,
        enrolled: selectedBatch.enrolled || 0,
        status: selectedBatch.status || 'upcoming'
      };

      console.log('Updating batch with data:', updateData);

      // Update batch using api helper
      await api.updateBatch(selectedBatch.id, updateData);
      
      toast.success('Batch updated successfully!');
      setIsEditing(false);
      
      // Refresh batches list
      await fetchBatches();
      
      // Update the selected batch with new data
      const updatedBatch = batches.find(b => b.id === selectedBatch.id);
      if (updatedBatch) {
        setSelectedBatch({...updatedBatch, ...updateData});
      }

    } catch (error) {
      console.error('Error updating batch:', error);
      toast.error(error.message || 'Failed to update batch');
    }
  };

  // Close details modal
  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedBatch(null);
    setIsEditing(false);
  };

  const statusFilters = [
    { id: 'all', name: 'All Batches', count: batches.length },
    { id: 'active', name: 'Active', count: batches.filter(b => b.status === 'active').length },
    { id: 'upcoming', name: 'Upcoming', count: batches.filter(b => b.status === 'upcoming').length },
    { id: 'completed', name: 'Completed', count: batches.filter(b => b.status === 'completed').length }
  ];

  const filteredBatches = batches.filter(batch => {
    const matchesStatus = selectedStatus === 'all' || batch.status === selectedStatus;
    const matchesSearch = batch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          batch.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          batch.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (batch.coordinator_email && batch.coordinator_email.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const stats = [
    {
      name: 'Total Batches',
      value: batches.length,
      icon: BuildingOfficeIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Active Batches',
      value: batches.filter(b => b.status === 'active').length,
      icon: CheckCircleIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Total Students',
      value: batches.reduce((sum, b) => sum + (b.enrolled || 0), 0),
      icon: UserGroupIcon,
      color: 'bg-purple-500'
    },
    {
      name: 'Average Capacity',
      value: batches.length > 0 ? 
        `${Math.round(batches.reduce((sum, b) => sum + ((b.enrolled || 0) / (b.capacity || 1) * 100), 0) / batches.length)}%` : 
        '0%',
      icon: ChartBarIcon,
      color: 'bg-orange-500'
    }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="badge-success">Active</span>;
      case 'upcoming':
        return <span className="badge-info">Upcoming</span>;
      case 'completed':
        return <span className="badge-secondary">Completed</span>;
      default:
        return <span className="badge-secondary">{status}</span>;
    }
  };

  const getCapacityBar = (enrolled, capacity) => {
    const percentage = (enrolled / capacity) * 100;
    const colorClass = percentage >= 90 ? 'bg-red-500' : percentage >= 70 ? 'bg-yellow-500' : 'bg-green-500';
    
    return (
      <div className="w-full bg-secondary-200 rounded-full h-2">
        <div 
          className={`${colorClass} h-2 rounded-full transition-all duration-300`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        ></div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Batch Management</h1>
          <p className="mt-1 text-sm text-secondary-600">
            Manage student batches and academic programs
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="mt-4 sm:mt-0 btn-primary"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Create Batch
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">{stat.name}</p>
                <p className="text-2xl font-semibold text-secondary-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search batches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 input-field"
            />
          </div>
        </div>
        <div className="flex space-x-2 overflow-x-auto">
          {statusFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedStatus(filter.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium ${
                selectedStatus === filter.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-white text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              {filter.name} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Batches Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-secondary-600">Loading batches...</p>
          </div>
        </div>
      ) : filteredBatches.length === 0 ? (
        <div className="text-center py-12">
          <BuildingOfficeIcon className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No batches found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {batches.length === 0 ? "Get started by creating a new batch." : "Try adjusting your search or filters."}
          </p>
          {batches.length === 0 && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-6 btn-primary"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Create Your First Batch
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredBatches.map((batch) => (
            <div key={batch.id} className="card hover:shadow-lg transition-shadow duration-200">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <BuildingOfficeIcon className="h-5 w-5 text-primary-500" />
                      <h3 className="text-lg font-semibold text-secondary-900 truncate">
                        {batch.name}
                      </h3>
                    </div>
                    <p className="text-sm text-secondary-600 line-clamp-2 mb-2">
                      {batch.department} - {batch.year}
                    </p>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(batch.status)}
                    </div>
                  </div>
                </div>

                {/* Department and Year */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-secondary-600">Department:</span>
                    <span className="font-medium text-secondary-900">{batch.department}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-secondary-600">Year:</span>
                    <span className="font-medium text-secondary-900">{batch.year || 'Not set'}</span>
                  </div>
                </div>

                {/* Enrollment Progress */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-secondary-600">Enrollment:</span>
                    <span className="font-medium text-secondary-900">
                      {batch.enrolled || 0} / {batch.capacity || 'N/A'}
                    </span>
                  </div>
                  {batch.capacity && getCapacityBar(batch.enrolled || 0, batch.capacity)}
                  {batch.capacity && (
                    <div className="text-xs text-secondary-500 mt-1">
                      {Math.round(((batch.enrolled || 0) / batch.capacity) * 100)}% capacity
                    </div>
                  )}
                </div>

                {/* Fees */}
                {batch.fees && (
                  <div className="space-y-1 mb-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-secondary-600">Fees:</span>
                      <span className="font-medium text-secondary-900">${batch.fees}</span>
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex space-x-2">
                  <button 
                    onClick={() => viewBatchDetails(batch)}
                    className="flex-1 btn-secondary text-xs py-2"
                  >
                    View Details
                  </button>
                  <button 
                    onClick={() => deleteBatch(batch.id)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Batch Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-medium text-secondary-900 mb-6">Create New Batch</h3>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Batch Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Bachelor in Computer Science - 2024 A"
                      className="input-field"
                      value={newBatch.name}
                      onChange={(e) => setNewBatch({...newBatch, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Department *
                    </label>
                    <select 
                      className="input-field" 
                      value={newBatch.department}
                      onChange={(e) => setNewBatch({...newBatch, department: e.target.value})}
                      required
                    >
                      <option value="">Select Department</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Biology">Biology</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Business">Business</option>
                      <option value="Arts">Arts</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Year
                    </label>
                    <input
                      type="number"
                      placeholder={new Date().getFullYear()}
                      min="2020"
                      max="2030"
                      className="input-field"
                      value={newBatch.year}
                      onChange={(e) => setNewBatch({...newBatch, year: parseInt(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Capacity
                    </label>
                    <input
                      type="number"
                      placeholder="50"
                      min="1"
                      max="200"
                      className="input-field"
                      value={newBatch.capacity}
                      onChange={(e) => setNewBatch({...newBatch, capacity: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Fees (USD)
                    </label>
                    <input
                      type="number"
                      placeholder="2500"
                      min="0"
                      className="input-field"
                      value={newBatch.fees}
                      onChange={(e) => setNewBatch({...newBatch, fees: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-8">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewBatch({
                      name: '',
                      department: '',
                      year: new Date().getFullYear(),
                      capacity: '',
                      fees: ''
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={createBatch}
                  className="btn-primary"
                >
                  Create Batch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Batch Details Modal */}
      {showDetailsModal && selectedBatch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-screen overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-semibold text-secondary-900">
                    Batch Details
                  </h3>
                  <p className="text-sm text-secondary-600 mt-1">
                    {isEditing ? 'Edit batch information' : 'View batch information'}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  {!isEditing ? (
                    <button
                      onClick={startEditing}
                      className="btn-secondary flex items-center space-x-2"
                    >
                      <PencilIcon className="h-4 w-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={cancelEditing}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveBatchChanges}
                        className="btn-primary"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}
                  <button
                    onClick={closeDetailsModal}
                    className="text-secondary-400 hover:text-secondary-600"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Batch Information */}
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Batch Name *
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        className="input-field"
                        value={selectedBatch.name || ''}
                        onChange={(e) => setSelectedBatch({...selectedBatch, name: e.target.value})}
                        required
                      />
                    ) : (
                      <p className="text-secondary-900 font-medium">{selectedBatch.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Department *
                    </label>
                    {isEditing ? (
                      <select 
                        className="input-field"
                        value={selectedBatch.department || ''}
                        onChange={(e) => setSelectedBatch({...selectedBatch, department: e.target.value})}
                        required
                      >
                        <option value="">Select Department</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Physics">Physics</option>
                        <option value="Chemistry">Chemistry</option>
                        <option value="Biology">Biology</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Business">Business</option>
                        <option value="Arts">Arts</option>
                      </select>
                    ) : (
                      <p className="text-secondary-900">{selectedBatch.department}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Year
                    </label>
                    {isEditing ? (
                      <input
                        type="number"
                        min="2020"
                        max="2030"
                        className="input-field"
                        value={selectedBatch.year || ''}
                        onChange={(e) => setSelectedBatch({...selectedBatch, year: parseInt(e.target.value)})}
                      />
                    ) : (
                      <p className="text-secondary-900">{selectedBatch.year || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Capacity
                    </label>
                    {isEditing ? (
                      <input
                        type="number"
                        min="1"
                        max="200"
                        className="input-field"
                        value={selectedBatch.capacity || ''}
                        onChange={(e) => setSelectedBatch({...selectedBatch, capacity: e.target.value})}
                      />
                    ) : (
                      <p className="text-secondary-900">{selectedBatch.capacity ? `${selectedBatch.capacity} students` : 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Fees (USD)
                    </label>
                    {isEditing ? (
                      <input
                        type="number"
                        min="0"
                        className="input-field"
                        value={selectedBatch.fees || ''}
                        onChange={(e) => setSelectedBatch({...selectedBatch, fees: e.target.value})}
                      />
                    ) : (
                      <p className="text-secondary-900">${selectedBatch.fees || '0'}</p>
                    )}
                  </div>
                </div>

                {/* Status and Statistics */}
                {!isEditing && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-secondary-200">
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        Status
                      </label>
                      <p className="text-secondary-900">
                        {getStatusBadge(selectedBatch.status)}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        Current Enrollment
                      </label>
                      <p className="text-secondary-900">
                        {selectedBatch.enrolled || 0} / {selectedBatch.capacity || 'N/A'} students
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 mb-2">
                        Capacity Utilization
                      </label>
                      <p className="text-secondary-900">
                        {selectedBatch.capacity ? Math.round(((selectedBatch.enrolled || 0) / selectedBatch.capacity) * 100) + '%' : 'N/A'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Database Setup Modal */}
      {showDatabaseSetup && (
        <DatabaseSetup onClose={() => setShowDatabaseSetup(false)} />
      )}
    </div>
  );
};

export default AdminBatches;
